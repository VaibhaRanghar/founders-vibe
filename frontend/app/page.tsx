"use client";

import { useEffect, useState } from "react";

const API = "http://localhost:8000";

type Lead = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  source: string | null;
  message: string;
  classification: string | null;
  suggested_reply: string | null;
  contacted: boolean;
  created_at: string;
};

type Filter = "All" | "Hot" | "Warm" | "Cold";

const classificationColors: Record<string, string> = {
  Hot: "bg-red-100 text-red-700 border border-red-200",
  Warm: "bg-yellow-100 text-yellow-700 border border-yellow-200",
  Cold: "bg-blue-100 text-blue-600 border border-blue-200",
};

export default function Dashboard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filter, setFilter] = useState<Filter>("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchLeads(classification?: string) {
    setLoading(true);
    setError("");
    try {
      const url =
        classification && classification !== "All"
          ? `${API}/leads?classification=${classification}`
          : `${API}/leads`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch leads");
      const data = await res.json();
      setLeads(data);
    } catch (e) {
      setError("Could not connect to backend. Make sure it's running on port 8000.");
    } finally {
      setLoading(false);
    }
  }

  async function markContacted(leadId: number) {
    await fetch(`${API}/leads/${leadId}/contacted`, { method: "PATCH" });
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, contacted: true } : l))
    );
  }

  useEffect(() => {
    fetchLeads(filter);
    // refresh every 30 seconds to pick up leads from automation
    const interval = setInterval(() => fetchLeads(filter), 30000);
    return () => clearInterval(interval);
  }, [filter]);

  const hotCount = leads.filter((l) => l.classification === "Hot").length;
  const warmCount = leads.filter((l) => l.classification === "Warm").length;
  const coldCount = leads.filter((l) => l.classification === "Cold").length;

  return (
    <main className="max-w-7xl mx-auto px-6 py-10 w-full">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900">Lead Dashboard</h1>
        <p className="text-gray-500 mt-1 text-sm">
          AI-classified inbound leads — refreshes every 30s
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-600 font-medium">Hot</p>
          <p className="text-3xl font-semibold text-red-700 mt-1">{hotCount}</p>
        </div>
        <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4">
          <p className="text-sm text-yellow-600 font-medium">Warm</p>
          <p className="text-3xl font-semibold text-yellow-700 mt-1">{warmCount}</p>
        </div>
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
          <p className="text-sm text-blue-600 font-medium">Cold</p>
          <p className="text-3xl font-semibold text-blue-700 mt-1">{coldCount}</p>
        </div>
      </div>

      {/* Filter + refresh */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <label htmlFor="filter" className="text-sm text-gray-600 font-medium">
            Show:
          </label>
          <select
            id="filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value as Filter)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-gray-300"
          >
            <option value="All">All leads</option>
            <option value="Hot">Hot only</option>
            <option value="Warm">Warm only</option>
            <option value="Cold">Cold only</option>
          </select>
        </div>

        <button
          id="refresh-btn"
          onClick={() => fetchLeads(filter)}
          className="text-sm text-gray-500 hover:text-gray-800 transition-colors"
        >
          ↻ Refresh
        </button>
      </div>

      {/* Error state */}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 mb-4">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        {loading ? (
          <div className="text-center text-gray-400 py-16 text-sm">Loading leads...</div>
        ) : leads.length === 0 ? (
          <div className="text-center text-gray-400 py-16 text-sm">
            No leads found.{" "}
            <a
              href={`${API}/leads/bulk`}
              className="underline hover:text-gray-600"
              target="_blank"
              rel="noreferrer"
            >
              Import sample data
            </a>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs text-gray-500 uppercase tracking-wider">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-4 py-3 font-medium">Source</th>
                <th className="px-4 py-3 font-medium w-48">Message</th>
                <th className="px-4 py-3 font-medium">Classification</th>
                <th className="px-4 py-3 font-medium w-56">Suggested Reply</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {leads.map((lead) => (
                <tr
                  key={lead.id}
                  className={`hover:bg-gray-50 transition-colors ${
                    lead.contacted ? "opacity-40" : ""
                  }`}
                >
                  <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">
                    {lead.name}
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                    {lead.email}
                  </td>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                    {lead.phone ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap capitalize">
                    {lead.source?.replace("_", " ") ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-600 max-w-[200px]">
                    <span title={lead.message}>
                      {lead.message.length > 80
                        ? lead.message.slice(0, 80) + "…"
                        : lead.message}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {lead.classification ? (
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          classificationColors[lead.classification] ??
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {lead.classification}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600 max-w-[220px]">
                    <span title={lead.suggested_reply ?? ""}>
                      {lead.suggested_reply && lead.suggested_reply.length > 90
                        ? lead.suggested_reply.slice(0, 90) + "…"
                        : lead.suggested_reply ?? "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {lead.contacted ? (
                      <span className="text-xs text-gray-400 font-medium">✓ Contacted</span>
                    ) : (
                      <button
                        id={`contact-btn-${lead.id}`}
                        onClick={() => markContacted(lead.id)}
                        className="text-xs font-medium text-white bg-gray-800 hover:bg-gray-700 rounded-lg px-3 py-1.5 transition-colors"
                      >
                        Mark Contacted
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <p className="text-xs text-gray-400 text-center mt-6">
        {leads.length} lead{leads.length !== 1 ? "s" : ""} total
      </p>
    </main>
  );
}
