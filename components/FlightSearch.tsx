"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { ROUTE_GUIDES, ROUTE_SHORTCUTS } from "@/lib/airlineData";
import { addDays, formatDuration, formatLocalDateTime, formatMoney, todayIsoDate } from "@/lib/dateTime";
import type { Airport, PublicSchedule } from "@/lib/types";

interface SearchForm {
  date1: string;
  date2: string;
  orig: string;
  dest: string;
}

type SortMode = "departure" | "price" | "availability" | "duration";

function initialForm(): SearchForm {
  const start = todayIsoDate();
  return {
    date1: start,
    date2: addDays(start, 35),
    orig: "NZNE",
    dest: "ANY"
  };
}

function airportLabel(airport: Airport): string {
  return `${airport.city} (${airport.code})`;
}

function availabilityLabel(schedule: PublicSchedule): string {
  if (schedule.seatsAvailable <= 0) return "Sold out";
  if (schedule.seatsAvailable === schedule.capacity) return "All seats open";
  if (schedule.seatsAvailable <= 2) return "Limited seats";
  return "Seats available";
}

function availabilityClass(schedule: PublicSchedule): string {
  if (schedule.seatsAvailable <= 0) return "status-pill danger";
  if (schedule.seatsAvailable <= 2) return "status-pill warning";
  return "status-pill success";
}

export default function FlightSearch() {
  const [form, setForm] = useState<SearchForm>(() => initialForm());
  const [airports, setAirports] = useState<Airport[]>([]);
  const [results, setResults] = useState<PublicSchedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("departure");

  const destinationOptions = useMemo(() => airports.filter((airport) => airport.code !== form.orig), [airports, form.orig]);

  const sortedResults = useMemo(() => {
    const copy = [...results];
    copy.sort((a, b) => {
      if (sortMode === "price") return a.price - b.price || new Date(a.departureUtc).getTime() - new Date(b.departureUtc).getTime();
      if (sortMode === "availability") return b.seatsAvailable - a.seatsAvailable || new Date(a.departureUtc).getTime() - new Date(b.departureUtc).getTime();
      if (sortMode === "duration") return a.durationMinutes - b.durationMinutes || new Date(a.departureUtc).getTime() - new Date(b.departureUtc).getTime();
      return new Date(a.departureUtc).getTime() - new Date(b.departureUtc).getTime();
    });
    return copy;
  }, [results, sortMode]);

  const searchStats = useMemo(() => {
    if (results.length === 0) return null;
    const openFlights = results.filter((schedule) => schedule.seatsAvailable > 0).length;
    const cheapest = results.reduce((current, schedule) => (schedule.price < current.price ? schedule : current), results[0]);
    const totalSeats = results.reduce((total, schedule) => total + schedule.seatsAvailable, 0);
    return { openFlights, cheapest, totalSeats };
  }, [results]);

  const routeGuide = useMemo(() => {
    if (form.orig === "ANY" || form.dest === "ANY") return null;
    return ROUTE_GUIDES.find(
      (route) =>
        (route.origin === form.orig && route.destination === form.dest) ||
        (route.origin === form.dest && route.destination === form.orig)
    );
  }, [form.orig, form.dest]);

  async function loadMeta() {
    const response = await fetch("/api/airports");
    const data = await response.json();
    setAirports(data.airports || []);
  }

  async function runSearch(nextForm: SearchForm = form) {
    setLoading(true);
    setError("");
    setSearched(true);

    const params = new URLSearchParams({
      date1: nextForm.date1,
      date2: nextForm.date2
    });

    if (nextForm.orig !== "ANY") params.set("orig", nextForm.orig);
    if (nextForm.dest !== "ANY") params.set("dest", nextForm.dest);

    try {
      const response = await fetch(`/api/schedules?${params.toString()}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Search failed.");
      setResults(data.schedules || []);
    } catch (searchError) {
      setResults([]);
      setError(searchError instanceof Error ? searchError.message : "Search failed.");
    } finally {
      setLoading(false);
    }
  }

  function updateField(name: keyof SearchForm, value: string) {
    setForm((current) => {
      const next = { ...current, [name]: value };
      if (name === "orig" && next.dest === value) next.dest = "ANY";
      return next;
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runSearch();
  }

  function useShortcut(origin: string, destination: string) {
    const next = { ...form, orig: origin, dest: destination };
    setForm(next);
    void runSearch(next);
  }

  function swapRoute() {
    if (form.orig === "ANY" || form.dest === "ANY") return;
    const next = { ...form, orig: form.dest, dest: form.orig };
    setForm(next);
    void runSearch(next);
  }

  useEffect(() => {
    void loadMeta();
    void runSearch(initialForm());
  }, []);

  return (
    <section className="booking-shell" aria-label="Flight search">
      <form className="search-panel rich-search-panel" onSubmit={submit}>
        <p className="eyebrow">Smart flight search</p>
        <h2>Find scheduled flights</h2>
        <p className="muted form-intro">
          Select a route and date range. Broader ranges work better for infrequent services such as Sydney, Lake Tekapo, and the Chatham Islands.
        </p>

        <div className="form-grid">
          <label>
            From
            <select value={form.orig} onChange={(event) => updateField("orig", event.target.value)}>
              <option value="ANY">Any origin</option>
              {airports.map((airport) => (
                <option key={airport.code} value={airport.code}>
                  {airportLabel(airport)}
                </option>
              ))}
            </select>
          </label>

          <label>
            To
            <select value={form.dest} onChange={(event) => updateField("dest", event.target.value)}>
              <option value="ANY">Any destination</option>
              {destinationOptions.map((airport) => (
                <option key={airport.code} value={airport.code}>
                  {airportLabel(airport)}
                </option>
              ))}
            </select>
          </label>

          <button className="ghost-action swap-action" type="button" onClick={swapRoute} disabled={form.orig === "ANY" || form.dest === "ANY"}>
            Swap origin and destination
          </button>

          <label>
            Earliest date
            <input type="date" value={form.date1} onChange={(event) => updateField("date1", event.target.value)} />
          </label>

          <label>
            Latest date
            <input type="date" value={form.date2} onChange={(event) => updateField("date2", event.target.value)} />
          </label>

          <label>
            Sort results
            <select value={sortMode} onChange={(event) => setSortMode(event.target.value as SortMode)}>
              <option value="departure">Departure time</option>
              <option value="price">Lowest fare</option>
              <option value="availability">Most seats available</option>
              <option value="duration">Shortest duration</option>
            </select>
          </label>
        </div>

        <div className="route-shortcuts" aria-label="Route shortcuts">
          {ROUTE_SHORTCUTS.map((shortcut) => (
            <button key={shortcut.label} type="button" onClick={() => useShortcut(shortcut.origin, shortcut.destination)}>
              {shortcut.label}
            </button>
          ))}
        </div>

        {routeGuide && (
          <div className="route-tip-card">
            <strong>{routeGuide.title}</strong>
            <p>{routeGuide.searchTip}</p>
          </div>
        )}

        <button className="primary-action" type="submit" disabled={loading}>
          {loading ? "Searching..." : "Search flights"}
        </button>
      </form>

      <div className="results-panel">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">Available scheduled flights</p>
            <h2>{results.length ? `${results.length} matching flights` : "Flight results"}</h2>
          </div>
          <Link className="secondary-action" href="/routes">Route guide</Link>
        </div>

        {searchStats && (
          <div className="mini-stat-grid" aria-label="Search result summary">
            <div>
              <strong>{searchStats.openFlights}</strong>
              <span>Open flights</span>
            </div>
            <div>
              <strong>{searchStats.totalSeats}</strong>
              <span>Total seats left</span>
            </div>
            <div>
              <strong>{formatMoney(searchStats.cheapest.price)}</strong>
              <span>Lowest fare found</span>
            </div>
          </div>
        )}

        {error && <p className="alert error">{error}</p>}

        {!error && loading && <p className="muted">Loading scheduled flights...</p>}

        {!error && !loading && searched && results.length === 0 && (
          <div className="empty-state">
            <h3>No matching flights</h3>
            <p>Try a wider date range for Sydney, Great Barrier, Chatham Islands, or Lake Tekapo services.</p>
          </div>
        )}

        <div className="flight-list">
          {sortedResults.map((schedule) => {
            const bookedPercent = Math.min(100, Math.max(0, (schedule.seatsBooked / schedule.capacity) * 100));
            return (
              <article className="flight-card rich-flight-card" key={schedule.id}>
                <div className="flight-main">
                  <div className="flight-header-line">
                    <p className="flight-number">{schedule.flightNumber}</p>
                    <span className={availabilityClass(schedule)}>{availabilityLabel(schedule)}</span>
                  </div>
                  <h3>
                    {schedule.origin.city} to {schedule.destination.city}
                  </h3>
                  <p className="muted">{schedule.serviceName}</p>
                  <div className="code-row">
                    <span>{schedule.origin.code}</span>
                    <span>→</span>
                    <span>{schedule.destination.code}</span>
                  </div>
                </div>

                <div className="flight-times">
                  <div>
                    <span>Depart local time</span>
                    <strong>{formatLocalDateTime(schedule.departureLocal)}</strong>
                    <small>{schedule.origin.name} · {schedule.origin.zoneLabel}</small>
                  </div>
                  <div>
                    <span>Arrive local time</span>
                    <strong>{formatLocalDateTime(schedule.arrivalLocal)}</strong>
                    <small>{schedule.destination.name} · {schedule.destination.zoneLabel}</small>
                  </div>
                </div>

                <div className="flight-meta enhanced-meta">
                  <span>{schedule.aircraftName}</span>
                  <span>{formatDuration(schedule.durationMinutes)}</span>
                  <span>{schedule.seatsAvailable} of {schedule.capacity} seats left</span>
                  <div className="seat-meter" aria-label={`${schedule.seatsBooked} seats booked out of ${schedule.capacity}`}>
                    <div style={{ width: `${bookedPercent}%` }} />
                  </div>
                  <strong>{formatMoney(schedule.price)}</strong>
                </div>

                {schedule.seatsAvailable > 0 ? (
                  <Link className="secondary-action" href={`/book/${schedule.id}`}>
                    Book this flight
                  </Link>
                ) : (
                  <span className="sold-out">Full</span>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
