/**
 * Where the live database is.
 *
 * The privacy page tells parents this, and scripts/migrate.mjs refuses to put
 * the site online if it isn't true. The website runs in the same place (see
 * vercel.json), so each page only makes a short trip to the database.
 */
export const DATABASE_HOME = { place: 'Ireland', region: 'eu-west-1', website: 'dub1' };
