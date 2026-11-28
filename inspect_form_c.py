import os
import docx

doc_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "Daily Diary book", "Form C - PROGRESS REPORT.docx")
doc = docx.Document(doc_path)
t = doc.tables[0]

print("\n--- Performance Ratings Matrix (Row 27) ---")
nested_tbl = t.rows[27].cells[0].tables[0]
for r_idx in range(len(nested_tbl.rows)):
    row_vals = []
    for c_idx in range(len(nested_tbl.rows[r_idx].cells)):
        val = nested_tbl.rows[r_idx].cells[c_idx].text.strip()
        row_vals.append(val if val else "-")
    line = f"  R{r_idx}: " + " | ".join(row_vals)
    print(line.encode("ascii", "replace").decode("ascii"))

print("\n--- Training Supervisor Details (Rows 33-37) ---")
for r_idx in range(33, 38):
    lbl = t.rows[r_idx].cells[0].text.strip()
    val = t.rows[r_idx].cells[2].text.strip()
    print(f"  {lbl}: {val}")

