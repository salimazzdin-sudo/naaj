RAEE V6 - European nutrition laboratory update

Nutrition framework:
- INRA 2018-oriented ingredient and ration indicators: UFL, UFV, PDI, PDIA, BPR, dry matter, crude protein, NDF, starch, Ca and P.
- Optional MP and ME values allow comparison with other European feed tables/systems when sourced values are entered.
- Roughage share is calculated from ingredient classification; abundant forage is a management setting, not an assumed numeric forage intake.
- Daily requirement targets are entered from a suitable sheep requirement table for the animal's liveweight, production stage, litter size and expected performance.

Important scientific limitation:
This update calculates weighted ration supplies from entered feed-table/lab values. It does NOT implement the complete INRA 2018/Systali rumen interaction, intake capacity, PDI response, or full AFRC/DLG requirement equations. Do not convert ME to UFL, MP to PDI, or crude protein to MP automatically. Populate values from a lab analysis or a named feed table, and preserve the source for each ingredient.

The existing local database schema is preserved; new ingredient fields are optional and backward-compatible. Existing ingredients will show blank/zero for new fields until reviewed and populated.
