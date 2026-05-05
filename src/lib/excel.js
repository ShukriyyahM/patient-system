import * as XLSX from "xlsx";

export async function loadData() {
    const res = await fetch("/data.xlsx");
    const buffer = await res.arrayBuffer();

    const workbook = XLSX.read(buffer);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];

    return XLSX.utils.sheet_to_json(sheet);
}