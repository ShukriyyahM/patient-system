"use client";

import { useEffect, useState } from "react";
import * as XLSX from "xlsx";

export default function Dashboard() {
  const [data, setData] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [query, setQuery] = useState("");
  const [loadingExport, setLoadingExport] = useState(false);

  useEffect(() => {
    fetch("/data.xlsx")
      .then(res => res.arrayBuffer())
      .then(buffer => {
        const workbook = XLSX.read(buffer);
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const result = XLSX.utils.sheet_to_json(sheet);

        setData(result);
        setFiltered(result);
      });
  }, []);

 
  useEffect(() => {
    const delay = setTimeout(() => {
      const q = String(query || "").toLowerCase();

      const result = data.filter(row =>
        Object.values(row).some(val =>
          String(val || "").toLowerCase().includes(q)
        )
      );

      setFiltered(result);
    }, 300);

    return () => clearTimeout(delay);
  }, [query, data]);

 
  const exportData = () => {
    setLoadingExport(true);

    setTimeout(() => {
      const ws = XLSX.utils.json_to_sheet(filtered);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Data");

      XLSX.writeFile(wb, "patients.xlsx");
      setLoadingExport(false);
    }, 500);
  };

  
  const totalPatients = new Set(data.map(d => d.patient_id)).size;

  
  const recent = data.slice(-5).reverse();

  return (
    <div className="p-6 space-y-6">

     
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Patient Dashboard</h1>

        <button
          onClick={() => {
            localStorage.removeItem("auth");
            window.location.href = "/login";
          }}
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
          Logout
        </button>
      </div>

      
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-xl shadow">
          <p className="text-gray-500 text-sm">Total Patients</p>
          <h2 className="text-3xl font-bold text-blue-600">{totalPatients}</h2>
        </div>

        <div className="bg-white p-5 rounded-xl shadow">
          <p className="text-gray-500 text-sm">Total Records</p>
          <h2 className="text-3xl font-bold text-green-600">{data.length}</h2>
        </div>
      </div>

      
      <div className="bg-white p-4 rounded-xl shadow">
        <h3 className="font-semibold mb-3">Recent Visits</h3>

        {recent.map((r, i) => (
          <div key={i} className="border-b py-2 text-sm">
            {r.name || "Unknown"} — {r["diseases/extra_info"] || "No info"}
          </div>
        ))}
      </div>

      
      <div className="flex gap-3 bg-white p-3 rounded-xl shadow">
        <input
          placeholder="Search patients, diseases, notes..."
          className="flex-1 outline-none"
          onChange={(e) => setQuery(e.target.value)}
        />

        <button
          onClick={exportData}
          disabled={loadingExport}
          className="bg-black text-white px-4 py-2 rounded"
        >
          {loadingExport ? "Exporting..." : "Export"}
        </button>
      </div>

      
      <div className="bg-white rounded-xl shadow overflow-auto `max-h-100`">
        <table className="w-full text-sm">

          <thead className="sticky top-0 bg-gray-100">
            <tr>
              {filtered[0] &&
                Object.keys(filtered[0]).map((h, i) => (
                  <th key={i} className="p-2 border text-left">
                    {h}
                  </th>
                ))}
            </tr>
          </thead>

          <tbody>
            {filtered.map((row, i) => (
              <tr key={row.patient_id || i} className="hover:bg-gray-50">

                {Object.values(row).map((val, j) => (
                  <td key={j} className="p-2 border `max-w-50 `truncate">
                    {val}
                  </td>
                ))}

              </tr>
            ))}
          </tbody>

        </table>
      </div>

    </div>
  );
}