# Hospital data

The search covers all of India once the National Hospital Directory is imported.

## Option A: from the data.gov.in API (recommended)

1. Sign up free at https://data.gov.in, open **My Account**, and copy your API key.
2. Add it to `backend/.env`:

   ```
   DATA_GOV_API_KEY=your-key-here
   ```

3. From the project root:

   ```
   docker compose up -d --force-recreate backend
   docker compose exec backend node scripts/import-hospitals.js --api
   ```

Then place hospitals that have no exact map location at their pincode (adds ~23,000 hospitals to "Near me", takes ~5 minutes):

```
docker compose exec backend node scripts/import-pincodes.js --api
```

Re-run the hospital import any time to refresh the data; it re-applies the saved pincode locations automatically. Add `--dry-run` to check without saving.

## Option B: from the CSV

1. Download the CSV (data.gov.in asks for a short form first):
   https://www.data.gov.in/resource/national-hospital-directory-geo-code-and-additional-parameters-updated-till-last-month
2. Save it in this folder as `hospital_directory.csv`.
3. `docker compose exec backend node scripts/import-hospitals.js data/hospital_directory.csv`

## Deployed (Atlas) database

Run from `backend/` with `DB_URL` set to the Atlas URL, e.g. `node scripts/import-hospitals.js --api`.

Data: National Health Portal and India Post (All India Pincode Directory), Government of India, under the Government Open Data License – India.
