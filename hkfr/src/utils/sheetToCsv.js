import ExcelJs from "exceljs";

export async function sheetToCsv(readStream) {
    const workbook = new ExcelJs.Workbook();
    await workbook.xlsx.read(readStream);
    const worksheet = workbook.worksheets[0];
    const csvData = [];
    worksheet.eachRow((row, _) => {
        const rowData = [];
        row.eachCell((cell, _) => {
            rowData.push(cell.value);
        });
        csvData.push(rowData.join(","));
    });
    return csvData.join("\n");
}