import * as XLSX from 'xlsx';

/**
 * Exports data to a multi-sheet Excel file
 * @param sheets Array of sheet objects containing name and data
 * @param fileName The name of the downloaded file
 */
export const exportToExcel = (
    sheets: { name: string; data: any[] }[],
    fileName: string = 'Hostel_Report'
) => {
    // 1. Create a new workbook
    const wb = XLSX.utils.book_new();

    sheets.forEach((sheet) => {
        // 2. Convert JSON data to worksheet
        const ws = XLSX.utils.json_to_sheet(sheet.data);

        // 3. Append worksheet to workbook
        XLSX.utils.book_append_sheet(wb, ws, sheet.name);
    });

    // 4. Generate and download file
    XLSX.writeFile(wb, `${fileName}_${new Date().toISOString().split('T')[0]}.xlsx`);
};
