"use client";

import { useEffect, useState } from "react";
import * as XLSX from "xlsx/dist/xlsx.full.min.js";

export default function Patients() {
  const [data, setData] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);

  
  useEffect(() => {
    fetch("/data.xlsx")
      .then((res) => res.arrayBuffer())
      .then((buffer) => {
        const workbook = XLSX.read(buffer);
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const result = XLSX.utils.sheet_to_json(sheet);

        setData(result);
        setFiltered(result);
      });
  }, []);

  
  useEffect(() => {
    const q = String(query || "").toLowerCase();

    const result = data.filter((row) =>
      Object.values(row).some((val) =>
        String(val || "").toLowerCase().includes(q)
      )
    );

    setFiltered(result);
  }, [query, data]);

 
  const rowsPerPage = 20;
  const [page, setPage] = useState(1);

  const totalPages = Math.ceil(filtered.length / rowsPerPage);

  const currentRows = filtered.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  return (
    <div className="space-y-6">

     
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Patients</h1>
        <p className="text-gray-500 text-sm">
          Manage and view all patient records
        </p>
      </div>

      
      <div className="bg-white p-6 rounded-2xl shadow flex justify-between items-center">
        <div>
          <p className="text-gray-500 text-sm">Total Records</p>
          <h2 className="text-4xl font-bold text-blue-600">
            {filtered.length}
          </h2>
        </div>
      </div>

     
      <div className="bg-white p-4 rounded-2xl shadow flex gap-3 text-blue-500">
        <input
          placeholder="Search patients, diseases, notes..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1); // reset page on search
          }}
          className="flex-1 p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      
      <div className="bg-white rounded-2xl shadow overflow-hidden">

        <div className="overflow-auto max-h-125">

          <table className="w-full text-sm">

           
            <thead className="sticky top-0 bg-gray-100">
              <tr>
                {filtered[0] &&
                  Object.keys(filtered[0]).map((h, i) => (
                    <th
                      key={i}
                      className="p-3 text-left text-gray-600 font-semibold border-b"
                    >
                      {h}
                    </th>
                  ))}
              </tr>
            </thead>

            
            <tbody>
              {currentRows.map((row, i) => (
                <tr
                  key={row.patient_id || i}
                  onClick={() => setSelected(row)}
                  className="hover:bg-blue-50 transition cursor-pointer border-b"
                >
                  {Object.entries(row).map(([key, val]) => (
                    <td
                      key={key}
                      className={`p-3 align-top ${
                        key === "diseases/extra_info"
                          ? "max-w-100 whitespace-normal text-gray-600"
                          : "max-w-37.5 truncate text-gray-800"
                      }`}
                    >
                      {val}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>

          </table>

        </div>

      </div>

     
      <div className="flex justify-center items-center gap-4">

        <button
          onClick={() => setPage((p) => Math.max(p - 1, 1))}
          className="px-4 py-1 text-blue-500 bg-gray-200 rounded"
        >
          Prev
        </button>

        <span className="text-blue-500">
          Page {page} of {totalPages || 1}
        </span>

        <button
          onClick={() =>
            setPage((p) => Math.min(p + 1, totalPages))
          }
          className="px-4 py-1 text-blue-500 bg-gray-200 rounded"
        >
          Next
        </button>

      </div>

      
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

          <div className="bg-white w-[90%] max-w-2xl rounded-2xl p-6 max-h-[80vh] overflow-auto">

            <h2 className="text-xl font-bold text-gray-600 mb-4">Patient Details</h2>

            {Object.entries(selected).map(([key, val]) => (
              <div key={key} className="mb-2 text-gray-800">
                <span className="font-semibold text-gray-700">{key}: </span>
                <span>{val}</span>
              </div>
            ))}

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