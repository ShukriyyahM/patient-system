"use client";

import { useEffect, useState } from "react";
import * as XLSX from "xlsx/dist/xlsx.full.min.js";

export default function Consultation() {
  const [data, setData] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch("/data.xlsx")
      .then(res => res.arrayBuffer())
      .then(buffer => {
        const workbook = XLSX.read(buffer);
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const result = XLSX.utils.sheet_to_json(sheet);

       
        const cleaned = result.filter(row => {
          const first = row["name/name"];
          const last = row["name/lastname"];
          const id = row["patient_id"];

          return first || last || id;
        });

        setData(cleaned);
      });
  }, []);

  
  function getName(row) {
    const first = row["name/name"];
    const last = row["name/lastname"];

    if (first && last) return `${first} ${last}`;
    if (first) return first;
    if (last) return last;
    return row["patient_id"]; 
  }

  return (
    <div className="p-6 space-y-6 bg-gray-100 min-h-screen">

      <h1 className="text-3xl font-bold text-gray-800">
        Consultation Records
      </h1>

      <div className="bg-white rounded-2xl shadow p-4">

        
        <div className="overflow-auto max-h-150 rounded-xl border">

          <table className="w-full text-sm">

            <thead className="sticky top-0 bg-gray-100 z-10">
              <tr>
                <th className="p-3 text-left font-semibold text-gray-700">
                  Name
                </th>
                <th className="p-3 text-left font-semibold text-gray-700">
                  Patient ID
                </th>
                <th className="p-3 text-left font-semibold text-gray-700">
                  Consultation
                </th>
              </tr>
            </thead>

            <tbody>
              {data.map((row, i) => (
                <tr
                  key={row.patient_id || i}
                  onClick={() => setSelected(row)}
                  className="border-b hover:bg-blue-50 transition cursor-pointer"
                >
                  <td className="p-3 font-medium text-gray-800">
                    {getName(row)}
                  </td>

                  <td className="p-3 text-gray-600">
                    {row["patient_id"] || ""}
                  </td>

                 
                  <td className="p-3 text-gray-700 max-w-125">
                    <div className="line-clamp-2">
                      {row["diseases/extra_info"] || "No info"}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>

        </div>

      </div>

      
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

          <div className="bg-white w-[90%] max-w-3xl rounded-2xl p-6 max-h-[80vh] overflow-auto shadow-xl">

            <h2 className="text-xl font-bold mb-4 text-gray-800">
              {getName(selected)}
            </h2>

            <p className="text-gray-700 leading-relaxed whitespace-pre-line">
              {selected["diseases/extra_info"]}
            </p>

            <button
              onClick={() => setSelected(null)}
              className="mt-6 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
            >
              Close
            </button>

          </div>

        </div>
      )}

    </div>
  );
}