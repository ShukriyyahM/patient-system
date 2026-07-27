"use client";

import { useEffect, useState } from "react";
import * as XLSX from "xlsx/dist/xlsx.full.min.js";

export default function Patients() {
  const [data, setData] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);

  
  useEffect(() => {
    fetch("/data.xlsx")
      .then((res) => res.arrayBuffer())
      .then((buffer) => {
        const workbook = XLSX.read(buffer, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const raw = XLSX.utils.sheet_to_json(sheet);

        console.log(raw[0]);

      const formattedMap = {};

      let currentPatientId = "";
      let currentPatientName = "";

      (raw || []). forEach((row) => {
        if (!row || typeof row !== "object") return;

        if (row["patient_id"]) {
          currentPatientId = String(row["patient_id"]).trim();

          const first = row["name/name"] || "";
          const last = row["name/lastname"] || "";

          currentPatientName = `${first} ${last}`.trim();
        }

        const patient_id = currentPatientId;
        const name = currentPatientName;

        if (!patient_id) return;

        const extra = String(
          row["diseases/extra_info"] || ""
        ).trim();

        if (!formattedMap[patient_id]) {
          formattedMap[patient_id] = {
            name,
            patient_id,
            records: [],
          };
        }

        if (extra) {
          formattedMap[patient_id].records.push(extra);
        }
      });

      const formatted = Object.values(formattedMap).map(
        (patient) => ({
          ...patient,
          extra_info: patient.records.join(
            "\n\n====================\n\n"
          ),
        })
      );

      console.log(formatted);

      setData(formatted);
      setFiltered(formatted);

    });
  },[]);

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
  const totalPages = Math.ceil(filtered.length / rowsPerPage);

  const currentRows = query 
   ? filtered 
   : filtered.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  useEffect(() => {
    if (query && filtered.length === 1) {
      setSelected(filtered[0]);
    }
  }, [query,filtered]);

  return (
    <div className="space-y-6">

     
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Patients</h1>
        <p className="text-gray-700 text-sm">
          Manage and view all patient records
        </p>
      </div>

     
      <div className="bg-white p-6 rounded-2xl shadow">
        <p className="text-gray-700 text-sm">Total Records</p>
        <h2 className="text-4xl font-bold text-blue-600">
          {filtered.length}
        </h2>
      </div>

      
      <div className="bg-white p-4 rounded-2xl text-blue-400 shadow flex gap-3">
        <input
          placeholder="Search patients, diseases, notes..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          className="flex-1 p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
        />

        
        {query && (
          <button
            onClick={() => setQuery("")}
            className="px-4 bg-blue-800 rounded text-white"
          >
            Clear
          </button>
        )}
      </div>

      
      <div className="bg-white rounded-2xl shadow text-gray-600 overflow-hidden">
        <div
          className={
            query
             ? "overflow-auto max-h-[80vh]"
             : "overflow-auto max-h-125"
          }
        >

          <table className="w-full text-sm">

            
            <thead className="sticky top-0 bg-gray-100">
              <tr>
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">Patient ID</th>
                <th className="p-3 text-left">diseases/extra_info</th>
              </tr>
            </thead>

            
            <tbody>
              {currentRows.map((row, i) => (
                <tr
                  key={row.patient_id || i}
                  onClick={() => setSelected(row)}
                  className="border-b hover:bg-blue-50 cursor-pointer"
                >
                  <td className="p-3 font-medium">
                    <div className="flex items-center gap-2">
                      <span>{row.name}</span>
                    </div>
                  </td>

                  <td className="p-3">{row.patient_id}</td>

                  <td className="p-3 align-top">
                    <div className={
                      query 
                      ? "max-h-100 whitespace-pre-wrap break-all" 
                      : "max-w-100 truncate"
                     }
                    >
                      {row.extra_info}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>

        </div>
      </div>

      
      <div className="flex justify-center gap-4">
        <button
          onClick={() => setPage((p) => Math.max(p - 1, 1))}
          className="px-4 py-1 text-white  bg-blue-700 rounded"
        >
          Prev
        </button>

        <span className="text-blue-800">
          Page {page} of {totalPages || 1}
        </span>

        <button
          onClick={() =>
            setPage((p) => Math.min(p + 1, totalPages))
          }
          className="px-4 py-1 text-white  bg-blue-700 rounded"
        >
          Next
        </button>
      </div>

     
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

          <div className="bg-white w-[90%] max-w-2xl p-6 rounded-xl max-h-[80vh] overflow-auto">

            <h2 className="text-xl font-bold mb-2 text-gray-600">
              {selected.name} 
            </h2>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
              <p className="font-semibold text-blue-700">
                Total Records: {selected.records?.length}
              </p>

              <p className="text-sm text-gray-600">
                Patient ID: {selected.patient_id}
              </p>
            </div>

            {/* <pre className="text-xs text-gray-600">
              {JSON.stringify(selected, null, 2)}
            </pre> */}

            {/* <p className="mb-4 text-red-500">
              Records found: {selected.records?.length}
            </p> */}

            <div className="max-h-[65vh] overflow-y-auto space-y-4 pr-2">
              {selected.records?.map((record, index) => (
                <details
                  key={index}
                  className="border rounded-lg p-2 bg-gray-100"
                >
                  <summary className="cursor-pointer font-semibold text-blue-700 mb-2">
                    Record {index + 1}
                  </summary>

                  <div className="mt-3 whitespace-pre-wrap break-all text-gray-700">
                    {record}
                  </div>
                </details>
              ))}
            </div>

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