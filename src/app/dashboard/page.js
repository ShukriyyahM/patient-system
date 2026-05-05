"use client";

import { useEffect, useState } from "react";
import * as XLSX from "xlsx";

export default function Dashboard() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [selected, setSelected] = useState(null);

  
  useEffect(() => {
    fetch("/data.xlsx")
      .then((res) => res.arrayBuffer())
      .then((buffer) => {
        const workbook = XLSX.read(buffer, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const result = XLSX.utils.sheet_to_json(sheet);

        setData(result);
        setFiltered(result);
      });
  }, []);

  
  useEffect(() => {
    if (!query) {
      setFiltered(data);
      return;
    }

    const q = query.toLowerCase();

    const result = data.filter((row) =>
      Object.values(row).some((val) =>
        String(val || "").toLowerCase().includes(q)
      )
    );

    setFiltered(result);
  }, [query, data]);

 
  const clearSearch = () => {
    setQuery("");
    setFiltered(data);
  };

  const topResult = filtered[0];

  const totalPatients = new Set(data.map((d) => d.patient_id)).size;
  const totalRecords = data.length;

  const recent = data.slice(0, 5);

 
  const getName = (r) => {
    const first = r["name/name"];
    const last = r["name/lastname"];
    if (first && last) return `${first} ${last}`;
    if (first) return first;
    if (last) return last;
    return r["patient_id"] || "";
  };

  return (
    <div className="p-6 space-y-6 bg-linear-to-br from-gray-100 to-gray-200 min-h-screen">

     
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>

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
        <div className="bg-white p-6 text-gray-900 rounded-2xl shadow">
          <p>Total Patients</p>
          <h2 className="text-3xl font-bold text-blue-600">
            {totalPatients}
          </h2>
        </div>

        <div className="bg-white p-6 text-gray-900 rounded-2xl shadow">
          <p>Total Records</p>
          <h2 className="text-3xl font-bold text-green-600">
            {totalRecords}
          </h2>
        </div>
      </div>

     
      <div className="grid grid-cols-2 gap-6">

        
        <div className="bg-white p-5 rounded-2xl shadow">
          <h3 className="font-semibold text-gray-800 mb-4">Recent Visits</h3>

          <div className="space-y-3 max-h-60 overflow-y-auto">
            {recent.map((r, i) => (
              <div key={i} className="flex justify-between">
                <span className="text-gray-700">
                  {getName(r)}
                </span>
                <span className="text-sm text-gray-500">
                  {r["patient_id"] || ""}
                </span>
              </div>
            ))}
          </div>
        </div>

       
        <div className="bg-linear-to-r from-blue-500 to-indigo-600 text-white p-6 rounded-2xl shadow">

          <p className="text-sm opacity-80">Search Records</p>

          
          <div className="relative">
            <input
              value={query}
              placeholder="Search patients..."
              className="mt-3 p-2 w-full rounded text-black pr-8 outline-none"
              onChange={(e) => setQuery(e.target.value)}
            />

            {query && (
              <span
                onClick={clearSearch}
                className="absolute right-2 top-5 cursor-pointer text-gray-500"
              >
                ✕
              </span>
            )}
          </div>

         
          {query && (
            <button
              onClick={clearSearch}
              className="mt-2 text-sm bg-white text-blue-600 px-3 py-1 rounded"
            >
              Clear
            </button>
          )}

         
          {topResult ? (
            <div
              onClick={() => setSelected(topResult)}
              className="mt-4 cursor-pointer"
            >
              <h2 className="text-xl font-bold">
                {getName(topResult)}
              </h2>

              <p className="text-sm">
                {topResult["patient_id"] || ""}
              </p>

              <p className="text-sm mt-2 line-clamp-2">
                {topResult["diseases/extra_info"] || "No info"}
              </p>
            </div>
          ) : (
            <p className="mt-4 text-sm opacity-80">
              No results found
            </p>
          )}

        </div>

      </div>

     
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">

          <div className="bg-white p-6 rounded-xl w-[90%] max-w-xl">

            <h2 className="text-xl font-bold mb-2">
              {getName(selected)}
            </h2>

            <p>{selected["diseases/extra_info"]}</p>

            <button
              onClick={() => setSelected(null)}
              className="mt-4 bg-red-500 text-white px-4 py-2 rounded"
            >
              Close
            </button>

          </div>

        </div>
      )}

    </div>
  );
}