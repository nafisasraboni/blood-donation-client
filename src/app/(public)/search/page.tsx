"use client";

import { useState } from "react";
import { jsPDF } from "jspdf";
import { Download, MapPin, Search } from "lucide-react";
import { apiJson } from "@/lib/api";
import { BLOOD_GROUPS, DISTRICTS } from "@/lib/geo-data";
import { getUpazilaOptions } from "@/lib/geo";
import { Avatar, Button, Card, CardContent, Label, Select } from "@/components/ui";
import type { DonorSearchResult } from "@/lib/types";

export default function SearchPage() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [results, setResults] = useState<DonorSearchResult[] | null>(null);
  const [searched, setSearched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const search = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setSearched(true);
    setError("");

    try {
      const query = new URLSearchParams({ bloodGroup, district, upazila });
      const data = await apiJson<{ data: DonorSearchResult[] }>(`/api/donors?${query.toString()}`);
      setResults(data.data || []);
    } catch (err) {
      setResults([]);
      setError(err instanceof Error ? err.message : "Could not search donors");
    } finally {
      setBusy(false);
    }
  };

  const downloadPdf = () => {
    if (!results) return;

    const doc = new jsPDF();
    const generatedAt = new Date().toLocaleString("en-GB");

    doc.setFillColor(185, 28, 28);
    doc.rect(0, 0, 210, 28, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("LifeDrop - Donor Search Results", 14, 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(
      `Blood group: ${bloodGroup}  |  District: ${district}  |  Upazila: ${upazila}`,
      14,
      22
    );

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(9);
    doc.text(`Generated: ${generatedAt}  |  Total donors found: ${results.length}`, 14, 37);

    let y = 48;
    results.forEach((donor, index) => {
      if (y > 276) {
        doc.addPage();
        y = 20;
      }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(`${index + 1}. ${donor.name}  (${donor.bloodGroup})`, 14, y);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      const line = `${donor.district}, ${donor.upazila}  |  ${donor.email}`;
      const wrapped = doc.splitTextToSize(line, 180) as string[];
      doc.text(wrapped, 14, y + 6);
      y += 6 + wrapped.length * 5 + 6;
    });

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("LifeDrop Blood Donation Platform - use donor contact details responsibly.", 14, 288);
    doc.save(`lifedrop-donors-${bloodGroup.replace("+", "pos").replace("-", "neg")}.pdf`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <div className="mx-auto mb-8 max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-red-600">Find help nearby</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Search Donors
        </h1>
        <p className="mt-3 text-slate-600">
          Find active blood donors near you by blood group, district, and upazila.
        </p>
      </div>

      <Card className="mb-8">
        <CardContent>
          <form onSubmit={search} className="grid gap-4 md:grid-cols-4">
            <div>
              <Label htmlFor="search-blood">Blood group</Label>
              <Select
                id="search-blood"
                required
                value={bloodGroup}
                onChange={(event) => setBloodGroup(event.target.value)}
              >
                <option value="">Select blood group</option>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label htmlFor="search-district">District</Label>
              <Select
                id="search-district"
                required
                value={district}
                onChange={(event) => {
                  setDistrict(event.target.value);
                  setUpazila("");
                }}
              >
                <option value="">Select district</option>
                {DISTRICTS.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label htmlFor="search-upazila">Upazila</Label>
              <Select
                id="search-upazila"
                required
                value={upazila}
                onChange={(event) => setUpazila(event.target.value)}
                disabled={!district}
              >
                <option value="">Select upazila</option>
                {getUpazilaOptions(district).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </div>

            <div className="flex items-end">
              <Button type="submit" className="w-full" disabled={busy}>
                <Search size={16} /> {busy ? "Searching…" : "Search"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {!searched ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <Search size={22} />
          </div>
          <p className="font-medium text-slate-800">Start your donor search</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            Choose a blood group, district, and upazila above. Matching active donors will appear here.
          </p>
        </div>
      ) : (
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900">
              {results?.length || 0} donor{results?.length === 1 ? "" : "s"} found
            </h2>
            {results && results.length > 0 && (
              <Button variant="outline" size="sm" onClick={downloadPdf}>
                <Download size={15} /> Download PDF
              </Button>
            )}
          </div>

          {error ? (
            <div className="rounded-2xl border border-red-100 bg-red-50 px-6 py-10 text-center">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          ) : !results ? (
            <p className="py-8 text-center text-slate-500">Searching…</p>
          ) : results.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
              <p className="font-medium text-slate-800">No donors found</p>
              <p className="mt-1 text-sm text-slate-500">
                Try a different blood group or nearby upazila.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((donor) => (
                <Card key={donor.id} className="h-full p-5">
                  <div className="flex items-start gap-3">
                    <Avatar src={donor.avatar} name={donor.name} className="h-12 w-12 text-base" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate font-semibold text-slate-900">{donor.name}</p>
                        <span className="shrink-0 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700">
                          {donor.bloodGroup}
                        </span>
                      </div>
                      <p className="truncate text-sm text-slate-500">{donor.email}</p>
                      <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
                        <MapPin size={14} className="shrink-0 text-red-500" />
                        <span className="truncate">
                          {donor.district}, {donor.upazila}
                        </span>
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
