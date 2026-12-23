"use client";

import { useState } from "react";
import { jsPDF } from "jspdf";
import { apiJson } from "@/lib/api";
import { BLOOD_GROUPS, DISTRICTS, UPAZILAS } from "@/lib/geo-data";
import { Button, Card, CardContent, Label, Select, Avatar } from "@/components/ui";

interface Donor {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bloodGroup: string;
  district: string;
  upazila: string;
}

export default function SearchPage() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [results, setResults] = useState<Donor[] | null>(null);
  const [searched, setSearched] = useState(false);
  const [busy, setBusy] = useState(false);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setSearched(true);
    try {
      const q = new URLSearchParams({ bloodGroup, district, upazila });
      const d = await apiJson<{ data: Donor[] }>(`/api/donors?${q.toString()}`);
      setResults(d.data);
    } catch {
      setResults([]);
    } finally {
      setBusy(false);
    }
  };

  const downloadPdf = () => {
    if (!results) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Donor Search Results", 14, 18);
    doc.setFontSize(10);
    doc.text(`Blood group: ${bloodGroup}  |  District: ${district}  |  Upazila: ${upazila}`, 14, 26);
    let y = 36;
    results.forEach((d, i) => {
      doc.text(`${i + 1}. ${d.name}  (${d.bloodGroup})  ${d.district}, ${d.upazila}  ${d.email}`, 14, y);
      y += 8;
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
    });
    doc.save("donor-search-results.pdf");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Search Donors</h1>
        <p className="mt-2 text-slate-600">Find active blood donors near you by blood group and location.</p>
      </div>

      <Card className="mb-8">
        <CardContent>
          <form onSubmit={search} className="grid gap-4 md:grid-cols-4">
            <div>
              <Label>Blood group</Label>
              <Select required value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)}>
                <option value="">Select blood group</option>
                {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
              </Select>
            </div>
            <div>
              <Label>District</Label>
              <Select required value={district} onChange={(e) => { setDistrict(e.target.value); setUpazila(""); }}>
                <option value="">Select district</option>
                {DISTRICTS.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
              </Select>
            </div>
            <div>
              <Label>Upazila</Label>
              <Select required value={upazila} onChange={(e) => setUpazila(e.target.value)} disabled={!district}>
                <option value="">Select upazila</option>
                {(UPAZILAS[DISTRICTS.find((d) => d.name === district)?.id || ""] || []).map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </Select>
            </div>
            <div className="flex items-end">
              <Button type="submit" className="w-full" disabled={busy}>{busy ? "Searching…" : "Search"}</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {searched && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              {results?.length || 0} donor{results?.length === 1 ? "" : "s"} found
            </h2>
            {results && results.length > 0 && (
              <Button variant="outline" size="sm" onClick={downloadPdf}>Download PDF</Button>
            )}
          </div>
          {!results ? (
            <p className="py-8 text-center text-slate-500">Searching…</p>
          ) : results.length === 0 ? (
            <p className="py-8 text-center text-slate-500">No donors found for these filters.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((d) => (
                <Card key={d.id} className="flex items-center gap-3 p-4">
                  <Avatar src={d.avatar} name={d.name} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{d.name}</p>
                    <p className="truncate text-sm text-slate-500">{d.email}</p>
                    <p className="mt-1 text-sm text-slate-700">
                      <span className="font-semibold text-red-600">{d.bloodGroup}</span> · {d.district}, {d.upazila}
                    </p>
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
