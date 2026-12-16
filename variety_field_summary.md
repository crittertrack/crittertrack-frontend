# Variety Field Summary

## Finding: `variety` is a UI display title, not a stored database field

### Database Structure (backup JSON `backups_auto-backup-2026-12-07T03-00-00_animals.json`):

The following three separate string fields exist in the database:

1. **`color`** - Line 60 in fields.md
2. **`coat`** - Line 57 in fields.md  
3. **`markings`** - Line 174 in fields.md

### UI Display:

- **`variety`** is a computed/derived field shown in the UI
- It combines: `color + markings + coat`
- Displayed as a single label for user-friendly animal records

### fields.md Confirmation (281 total fields):

- `color`: string type (line 60)
- `coat`: string type (line 57)
- `markings`: string type (line 174)
- `variety`: **NOT present** in the 281 stored database fields

### Summary:

| Database Field | Type | UI Presentation |
|---------------|------|-----------------|
| `color` | string | Component of `variety` |
| `coat` | string | Component of `variety` |
| `markings` | string | Component of `variety` |
| `variety` | N/A | UI title (computed) |

### Files Created:

- `C:\Projects\crittertrack-frontend\fields.md` - 281 field names with types
- `C:\Projects\crittertrack-frontend\variety_field_summary.md` - This summary

### Next Steps:

Use `fields.md` to map all 281 fields from backup data to markdown format for CTC8506 or other animal records. The `color`, `coat`, and `markings` fields can be combined at the application layer to display as `variety` if needed.