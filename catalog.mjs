// Lazy Solana stock/ETF catalog candidates — NOT the curated core in lib.mjs.
//
// Provenance (catalog audit, 2026-12-13; snapshot
// 2026-12-12T17:47:27Z): 2,153 Jupiter-verified Solana "stocks" tokens were
// screened (xStocks 1,543, Ondo 487, Backpack 96, PreStocks 15, Shift 8,
// Tessera 3, other 1). 83 tokens passed, 44 were thin-labelled, 2,026 were
// excluded. This file keeps only one token per underlying that is not already
// in the 20-asset core, minus the three audit rows CoinGecko has no
// artwork for (removed 2026-12-15: a token with no logo source is not
// listed), minus ten whose live pool price was incoherent (>15%) with the
// CoinGecko reference on 2026-12-16 with no proven cause (owner rule: a
// token that cannot be read honestly is not listed): 43 audit-passed + 27
// thin-labelled = 70 kept (the two thin
// preferred/variable-rate units STRC/CHAD are deliberately left out, as are
// private/pre-IPO, leveraged/inverse/VIX, non-US, empty and unchecked rows).
// ANT is not an exception: Anthropic, PBC, Nasdaq ANT, SEC CIK 2130357,
// trading since 2026-11-19 (SEC pricing FWP 2026-11-18); its private
// PreStocks unit was excluded in the same audit. No exchange field is
// carried per row, so listing status here is the dated audit's claim.
//
// Honest limits of that audit: mint + total GeckoTerminal reserve + a
// GeckoTerminal-vs-Jupiter price sanity check were proven; per-mint pool
// lists, the CoinGecko RWA reference and RWA history were NOT (GeckoTerminal
// 429 after 1,770 mints, and the audit used no CoinGecko key). So a row here
// is a partially verified candidate, never a verdict. /api/catalog fetches
// live pools (and, when available, the CoinGecko RWA reference) only for the
// page actually requested, and suppresses the verdict when no eligible pool
// exists or the pool price is incoherent with the reference. auditReserveUsd
// is the dated snapshot above, never shown as live liquidity. No logo URL is
// carried here: artwork comes from the server's CoinGecko RWA logo cache
// (api-core catalogLogos) or not at all -- never a downloaded file.
export const CATALOG_AUDIT={at:'2026-12-12T17:47:27.277481+00:00',screened:2153,
 passedTokens:83,thinTokens:44,excludedTokens:2026,coreAssets:20,
 keptTokens:70,removedNoLogo:3,removedIncoherent:10};
export const CATALOG=[
 {"id":"ant","symbol":"ANT","token":"ANT","name":"Anthropic","type":"stock","mint":"ANTBTZQ1EUuTxUs3tfeampxdqTWPHmwyJmcWj4xoAyNe","issuer":"Backpack","cik":2130357,"auditTier":"passed","auditReserveUsd":2700636,"auditDeviationPct":0.319,"coingeckoCoinId":null},
 {"id":"mu","symbol":"MU","token":"MU","name":"Micron Technology","type":"stock","mint":"MUxEsUKSMACyw5fZf68wxf5FLnZVhtU9CwH8uNNGay1","issuer":"Backpack","cik":723125,"auditTier":"passed","auditReserveUsd":1432971,"auditDeviationPct":-0.067,"coingeckoCoinId":"micron-technology-backpack-securities"},
 {"id":"ttwo","symbol":"TTWO","token":"TTWO","name":"Take-Two Interactive Software","type":"stock","mint":"TTWofwAge91oFhZs7kpQdyrVRkmevgM88xijGvQFbKo","issuer":"Backpack","cik":946581,"auditTier":"passed","auditReserveUsd":1305895,"auditDeviationPct":0.074,"coingeckoCoinId":"take-two-interactive-software-backpack-securities"},
 {"id":"skhy","symbol":"SKHY","token":"SKHY","name":"SK Hynix","type":"stock","mint":"SKHYhSjuRWHgikq8eRKbtBbpABgJSkd7ytQV14i9EQ3","issuer":"Backpack","cik":2120882,"auditTier":"passed","auditReserveUsd":875577,"auditDeviationPct":0.744,"coingeckoCoinId":"sk-hynix-backpack-securities"},
 {"id":"djt","symbol":"DJT","token":"DJT","name":"Trump Media & Technology Group Corp. Common Stock","type":"stock","mint":"DJTu7vi8norVzdVAffgvb39VP7wjKeTsgaMBJrzfxvoF","issuer":"Backpack","cik":1849635,"auditTier":"passed","auditReserveUsd":487489,"auditDeviationPct":0.066,"coingeckoCoinId":"trump-media-technology-group-corp-common-stock-backpack-securities"},
 {"id":"amc","symbol":"AMC","token":"AMC","name":"AMC Entertainment","type":"stock","mint":"AMC1qwR9KhiyrQBRPrxnfo4JfMeMZqEBvt5tgTytNNoc","issuer":"Backpack","cik":1411579,"auditTier":"passed","auditReserveUsd":244549,"auditDeviationPct":0.042,"coingeckoCoinId":"amc-entertainment-backpack-securities"},
 {"id":"amd","symbol":"AMD","token":"AMD","name":"Advanced Micro Devices","type":"stock","mint":"AMD8XwJXgQ9WV45Wyj9yFLejxzf2J6VM1PJY8bJEjeES","issuer":"Backpack","cik":2488,"auditTier":"passed","auditReserveUsd":178935,"auditDeviationPct":-0.031,"coingeckoCoinId":"advanced-micro-devices-backpack-securities"},
 {"id":"dkng","symbol":"DKNG","token":"DKNG","name":"DraftKings","type":"stock","mint":"DKNGQFNGQmoBdXSRGKJ8tTu7uPDasw5JDcfMmWniNfow","issuer":"Backpack","cik":1883685,"auditTier":"passed","auditReserveUsd":169574,"auditDeviationPct":-0.615,"coingeckoCoinId":"draftkings-backpack-securities"},
 {"id":"nke","symbol":"NKE","token":"NKE","name":"Nike","type":"stock","mint":"NKEda5nHhNGgjrE9nDdMvaEmkmJ96qqxzBVZEcKmjSg","issuer":"Backpack","cik":320187,"auditTier":"passed","auditReserveUsd":167363,"auditDeviationPct":0.463,"coingeckoCoinId":"nike-backpack-securities"},
 {"id":"blk","symbol":"BLK","token":"BLK","name":"BlackRock","type":"stock","mint":"BLKKYfF41c6xRPrtX1rdYbxLE1xxEdZUnxQsB5hcZ8Nf","issuer":"Backpack","cik":2012383,"auditTier":"passed","auditReserveUsd":152004,"auditDeviationPct":-0.806,"coingeckoCoinId":null},
 {"id":"brkb","symbol":"BRK.B","token":"BRK.Bx","name":"Berkshire Hathaway","type":"stock","mint":"Xs6B6zawENwAbWVi7w92rjazLuAr5Az59qgWKcNb45x","issuer":"xStocks","cik":1067983,"auditTier":"passed","auditReserveUsd":151452,"auditDeviationPct":-0.101,"coingeckoCoinId":"berkshire-hathaway-xstock"},
 {"id":"nflx","symbol":"NFLX","token":"NFLX","name":"Netflix","type":"stock","mint":"NFLX7qV57zuVxCoHy3s1jiGZyALraLNwttbxdvmYJLJ","issuer":"Backpack","cik":1065280,"auditTier":"passed","auditReserveUsd":146379,"auditDeviationPct":-1.97,"coingeckoCoinId":null},
 {"id":"lly","symbol":"LLY","token":"LLY","name":"Eli Lilly and Company","type":"stock","mint":"LLYuwZ33keFihgwoxXsBawy31AiRFLFSva32TYq5TvD","issuer":"Backpack","cik":59478,"auditTier":"passed","auditReserveUsd":144518,"auditDeviationPct":0.137,"coingeckoCoinId":"eli-lilly-and-company-backpack-securities"},
 {"id":"dram","symbol":"DRAM","token":"DRAM","name":"Roundhill Memory ETF","type":"etf","mint":"DRAMjSWR7HRfJKjRkvQWYL2bcaejaVhuxEcjf4pAY4Cw","issuer":"Backpack","cik":null,"auditTier":"passed","auditReserveUsd":137930,"auditDeviationPct":0.073,"coingeckoCoinId":"roundhill-memory-etf-backpack-securities"},
 {"id":"qubt","symbol":"QUBT","token":"QUBT","name":"Quantum Computing","type":"stock","mint":"QUBTAD8C9bMU9LvmMNgKPhrmBGbHvxpu6vfWQtThxxw","issuer":"Backpack","cik":1758009,"auditTier":"passed","auditReserveUsd":133659,"auditDeviationPct":-0.23,"coingeckoCoinId":"quantum-computing-backpack-securities"},
 {"id":"bot","symbol":"BOT","token":"BOT","name":"RoboStrategy","type":"stock","mint":"BoTx8y9ynfdxf5ZjWtCoBVkff52qKA82ysaLU8ZM6d8T","issuer":"Backpack","cik":2081119,"auditTier":"passed","auditReserveUsd":131402,"auditDeviationPct":0.047,"coingeckoCoinId":"robostrategy-backpack-securities"},
 {"id":"baba","symbol":"BABA","token":"BABA","name":"Alibaba Group Holding","type":"stock","mint":"BABANGA4JE7Kkam4nTrALAwAVgsNJUuFJnnkF7S16BZp","issuer":"Backpack","cik":1577552,"auditTier":"passed","auditReserveUsd":127499,"auditDeviationPct":-0.745,"coingeckoCoinId":"alibaba-group-holding-backpack-securities"},
 {"id":"rblx","symbol":"RBLX","token":"RBLX","name":"Roblox","type":"stock","mint":"RBLXDGRD64AtRamHMFVcjqne3Ar7NLWtFtYNtsrf1cE","issuer":"Backpack","cik":1315098,"auditTier":"passed","auditReserveUsd":118347,"auditDeviationPct":0.62,"coingeckoCoinId":"roblox-backpack-securities"},
 {"id":"copx","symbol":"COPX","token":"COPX","name":"Global X Copper Miners ETF","type":"etf","mint":"CzLTZppPdZtTjyq3WGpHLstoc3GLhu7zH5Zg6xUa6Gv5","issuer":"Backpack","cik":null,"auditTier":"passed","auditReserveUsd":115978,"auditDeviationPct":-0.149,"coingeckoCoinId":"global-x-copper-miners-etf-backpack-securities"},
 {"id":"hims","symbol":"HIMS","token":"HIMS","name":"Hims & Hers Health","type":"stock","mint":"HiMSSzzwkZkrXJ4PGVJRdtfLaANeAztjjcgk5Dxe7Lwx","issuer":"Backpack","cik":1773751,"auditTier":"passed","auditReserveUsd":113269,"auditDeviationPct":-0.056,"coingeckoCoinId":"hims-hers-health-backpack-securities"},
 {"id":"mrvl","symbol":"MRVL","token":"MRVL","name":"Marvell Technology","type":"stock","mint":"MRVLSjkR2ceUBukujaD3xCyHP1H3B2SzpsNTZF546jo","issuer":"Backpack","cik":1835632,"auditTier":"passed","auditReserveUsd":106814,"auditDeviationPct":-0.838,"coingeckoCoinId":"marvell-technology-backpack-securities"},
 {"id":"ko","symbol":"KO","token":"KOx","name":"Coca-Cola","type":"stock","mint":"XsaBXg8dU5cPM6ehmVctMkVqoiRG2ZjMo1cyBJ3AykQ","issuer":"xStocks","cik":21344,"auditTier":"passed","auditReserveUsd":104845,"auditDeviationPct":2.831,"coingeckoCoinId":"coca-cola-xstock"},
 {"id":"cost","symbol":"COST","token":"COST","name":"Costco Wholesale","type":"stock","mint":"CZEB3WNZuF2Yz1z2H81RcCk8T7fsw82KB33zqamASVsg","issuer":"Backpack","cik":909832,"auditTier":"passed","auditReserveUsd":96230,"auditDeviationPct":2.104,"coingeckoCoinId":"costco-wholesale-backpack-securities"},
 {"id":"rddt","symbol":"RDDT","token":"RDDT","name":"Reddit","type":"stock","mint":"RDDTGbhHwVXfyCvQMXzzowKjf5qrYBZAnehoXW83ooh","issuer":"Backpack","cik":1713445,"auditTier":"passed","auditReserveUsd":92466,"auditDeviationPct":-1.486,"coingeckoCoinId":"reddit-backpack-securities"},
 {"id":"race","symbol":"RACE","token":"RACE","name":"Ferrari","type":"stock","mint":"RACEyWiM2ztEZcJx2AHXU2eWjhxU57x3vXn92b39dLD","issuer":"Backpack","cik":1648416,"auditTier":"passed","auditReserveUsd":91313,"auditDeviationPct":-1.72,"coingeckoCoinId":null},
 {"id":"crwv","symbol":"CRWV","token":"CRWV","name":"CoreWeave","type":"stock","mint":"CRWVJeR2yEZuDUKYfGuKCHvLz8ywn4LGvovHfy5WiFmi","issuer":"Backpack","cik":1769628,"auditTier":"passed","auditReserveUsd":83898,"auditDeviationPct":0.173,"coingeckoCoinId":null},
 {"id":"lmt","symbol":"LMT","token":"LMT","name":"Lockheed Martin","type":"stock","mint":"LMT3i1BHgixFqPUgcyteJhnEz2dpy9i3cYy4pi9BoeV","issuer":"Backpack","cik":936468,"auditTier":"passed","auditReserveUsd":82354,"auditDeviationPct":0.525,"coingeckoCoinId":"lockheed-martin-backpack-securities"},
 {"id":"ibm","symbol":"IBM","token":"IBM","name":"International Business Machines","type":"stock","mint":"BMKdM4yUxX12moFqVk195k7coMbaybd4RUKCUdm7D1Sk","issuer":"Backpack","cik":51143,"auditTier":"passed","auditReserveUsd":79501,"auditDeviationPct":0.224,"coingeckoCoinId":"international-business-machines-backpack-securities"},
 {"id":"mrna","symbol":"MRNA","token":"MRNA","name":"Moderna","type":"stock","mint":"MRNAzXzhNcaEXJPibHEn8cd4vyekCDiivTyEwswLUCT","issuer":"Backpack","cik":1682852,"auditTier":"passed","auditReserveUsd":79175,"auditDeviationPct":-1.464,"coingeckoCoinId":"moderna-backpack-securities"},
 {"id":"grnd","symbol":"GRND","token":"GRND","name":"Grindr","type":"stock","mint":"GRNDYDpqwpCm6jVxpbh4xT5AM4r3p391qYsKTHqgaET2","issuer":"Backpack","cik":1820144,"auditTier":"passed","auditReserveUsd":79077,"auditDeviationPct":-0.164,"coingeckoCoinId":"grindr-backpack-securities"},
 {"id":"ura","symbol":"URA","token":"URA","name":"Global X Uranium ETF","type":"etf","mint":"URARfsinxCRw4JpvQhuT4CxavdZXZEMjv9ZwWmWpwag","issuer":"Backpack","cik":null,"auditTier":"passed","auditReserveUsd":77721,"auditDeviationPct":-0.084,"coingeckoCoinId":"global-x-uranium-etf-backpack-securities"},
 {"id":"pfe","symbol":"PFE","token":"PFE","name":"Pfizer","type":"stock","mint":"PFER6ENqP8r8NF3CqVt4mFowxsin3V5MLidBNQFCC3x","issuer":"Backpack","cik":78003,"auditTier":"passed","auditReserveUsd":77147,"auditDeviationPct":1.096,"coingeckoCoinId":"pfizer-backpack-securities"},
 {"id":"net","symbol":"NET","token":"NET","name":"Cloudflare","type":"stock","mint":"NETqruv6aqCknkyHpuMCBiBM3kxkhTEMPqhqNNUWFUe","issuer":"Backpack","cik":1477333,"auditTier":"passed","auditReserveUsd":63659,"auditDeviationPct":0.062,"coingeckoCoinId":null},
 {"id":"iren","symbol":"IREN","token":"IREN","name":"IREN","type":"stock","mint":"RENzhrJQgmAnfcLhU1U5XwAMc6TC15UA6jCbPBaasnj","issuer":"Backpack","cik":1878848,"auditTier":"passed","auditReserveUsd":62849,"auditDeviationPct":-0.032,"coingeckoCoinId":null},
 {"id":"nok","symbol":"NOK","token":"NOK","name":"Nokia Oyj","type":"stock","mint":"N7Q5fYX7YRnDQksfdBKnoUb3awm92n7QNAD35X3Rq1X","issuer":"Backpack","cik":924613,"auditTier":"passed","auditReserveUsd":59585,"auditDeviationPct":-1.85,"coingeckoCoinId":null},
 {"id":"lulu","symbol":"LULU","token":"LULU","name":"lululemon athletica inc.","type":"stock","mint":"LULUmT9VMttkfAJE236LXJcYJ2tTP7nunrSWR5G1BdS","issuer":"Backpack","cik":1397187,"auditTier":"passed","auditReserveUsd":58337,"auditDeviationPct":0.112,"coingeckoCoinId":"lululemon-athletica-inc-backpack-securities"},
 {"id":"mnst","symbol":"MNST","token":"MNST","name":"Monster Beverage","type":"stock","mint":"MNSTy46haEN7sEaeXAWBXG6zHaRikCvqf3krAEDzxr2","issuer":"Backpack","cik":865752,"auditTier":"passed","auditReserveUsd":58181,"auditDeviationPct":0.128,"coingeckoCoinId":null},
 {"id":"ups","symbol":"UPS","token":"UPS","name":"United Parcel Service","type":"stock","mint":"UPSqUeMHcWbkdg784XuBUEF9DtySSnW9ur5LAVdcuB9","issuer":"Backpack","cik":1090727,"auditTier":"passed","auditReserveUsd":56541,"auditDeviationPct":1.131,"coingeckoCoinId":"united-parcel-service-backpack-securities"},
 {"id":"bmnr","symbol":"BMNR","token":"BMNRx","name":"Bitmine","type":"stock","mint":"XsrBCwaH8c46xiqXBChzobgufRKxQxAWUWbndgBNzFn","issuer":"xStocks","cik":1829311,"auditTier":"passed","auditReserveUsd":54062,"auditDeviationPct":0.038,"coingeckoCoinId":"bitmine-xstock"},
 {"id":"gpro","symbol":"GPRO","token":"GPRO","name":"GoPro","type":"stock","mint":"GPRR2u6NS5yBQHWGauoJ9HXgjrTH8dDsrBfTV5zAYvDH","issuer":"Backpack","cik":1500435,"auditTier":"passed","auditReserveUsd":53618,"auditDeviationPct":-0.144,"coingeckoCoinId":"gopro-backpack-securities"},
 {"id":"shop","symbol":"SHOP","token":"SHOP","name":"Shopify","type":"stock","mint":"SH55hfaipFAbwT42nQYhRoM5o5t61QpkmJ6p62vXB3m","issuer":"Backpack","cik":1594805,"auditTier":"passed","auditReserveUsd":53051,"auditDeviationPct":-0.215,"coingeckoCoinId":"shopify-backpack-securities"},
 {"id":"htz","symbol":"HTZ","token":"HTZ","name":"Hertz Global Holdings, Inc Common Stock","type":"stock","mint":"HTZsLG4zqaNvWMwXSLHH3GG5KyJpKwpBRsKVdMG6hvzP","issuer":"Backpack","cik":1657853,"auditTier":"passed","auditReserveUsd":52135,"auditDeviationPct":-0.119,"coingeckoCoinId":"hertz-global-holdings-inc-common-stock-backpack-securities"},
 {"id":"sphr","symbol":"SPHR","token":"SPHR","name":"Sphere Entertainment Co.","type":"stock","mint":"SPHRp8cZaSQBTp1KMNP4V1X821SXhXWt4Q2yLdyHzju","issuer":"Backpack","cik":1795250,"auditTier":"passed","auditReserveUsd":50871,"auditDeviationPct":-0.105,"coingeckoCoinId":"sphere-entertainment-co-backpack-securities"},
 {"id":"snap","symbol":"SNAP","token":"SNAP","name":"Snap","type":"stock","mint":"SNAPcESrvnH8yUdgeMF6xm1hym9b6hW6s8YeqeHdZFz","issuer":"Backpack","cik":1564408,"auditTier":"thin","auditReserveUsd":49623,"auditDeviationPct":0.104,"coingeckoCoinId":"snap-backpack-securities"},
 {"id":"bb","symbol":"BB","token":"BB","name":"BlackBerry","type":"stock","mint":"BBosJLw8ZzoATiEyywiifx7AgmrD2Cm3XjFWbhbRhChy","issuer":"Backpack","cik":1070235,"auditTier":"thin","auditReserveUsd":48013,"auditDeviationPct":0.263,"coingeckoCoinId":"blackberry-backpack-securities"},
 {"id":"ptn","symbol":"PTN","token":"PTN","name":"Palatin Technologies, Inc.","type":"stock","mint":"PTNzAfFAB4LvoUQEUUGrFMyUoRLExMYjH6CcfyQfsVP","issuer":"Backpack","cik":911216,"auditTier":"thin","auditReserveUsd":46706,"auditDeviationPct":0.547,"coingeckoCoinId":"palatin-technologies-inc-common-stock-backpack-securities"},
 {"id":"ewy","symbol":"EWY","token":"EWY","name":"iShares MSCI South Korea ETF","type":"etf","mint":"EWY4owSJYMpwN33qGDu5gGxpkQkpMJu8ZUsQJaNZG5dv","issuer":"Backpack","cik":null,"auditTier":"thin","auditReserveUsd":43241,"auditDeviationPct":-0.098,"coingeckoCoinId":null},
 {"id":"uso","symbol":"USO","token":"USO","name":"United States Oil Fund, LP","type":"etf","mint":"USNv3NkKA27Dh4nsHJDPhW4VoEcTQmjoZyJt2dqdwFu","issuer":"Backpack","cik":1327068,"auditTier":"thin","auditReserveUsd":42903,"auditDeviationPct":0.265,"coingeckoCoinId":"united-states-oil-fund-lp-backpack-securities"},
 {"id":"riot","symbol":"RIOT","token":"RIOT","name":"Riot Platforms","type":"stock","mint":"RUKx7nBgm94pwRPbVm99xYVdcTDTUyGs8Cw3VSYQXHf","issuer":"Backpack","cik":1167419,"auditTier":"thin","auditReserveUsd":42427,"auditDeviationPct":-0.149,"coingeckoCoinId":null},
 {"id":"ba","symbol":"BA","token":"BA","name":"The Boeing Company","type":"stock","mint":"BArimz1PcKZr8PcPh3tcZ2dg4S7FJLk3cw6R5F8GsHKg","issuer":"Backpack","cik":12927,"auditTier":"thin","auditReserveUsd":41660,"auditDeviationPct":0.176,"coingeckoCoinId":"the-boeing-company-backpack-securities"},
 {"id":"cbrs","symbol":"CBRS","token":"CBRS","name":"Cerebras Systems","type":"stock","mint":"CBRSFBbQPpp77NpMcwbTN6fhBHmZM94oFLJvruytw4Fi","issuer":"Backpack","cik":2021728,"auditTier":"thin","auditReserveUsd":41266,"auditDeviationPct":-0.058,"coingeckoCoinId":null},
 {"id":"cmg","symbol":"CMG","token":"CMG","name":"Chipotle Mexican Grill","type":"stock","mint":"CMGi497VQA9RiHVWpQi5B847vN8RLaEwcMhB5kEUhkAQ","issuer":"Backpack","cik":1058090,"auditTier":"thin","auditReserveUsd":40848,"auditDeviationPct":0.12,"coingeckoCoinId":null},
 {"id":"tsm","symbol":"TSM","token":"TSM","name":"Taiwan Semiconductor Manufacturing Company","type":"stock","mint":"TSM2Hiuf7Z9REcwZFQvsBEekBYCYziWBABfFnj6V6gQ","issuer":"Backpack","cik":1046179,"auditTier":"thin","auditReserveUsd":38082,"auditDeviationPct":0.86,"coingeckoCoinId":null},
 {"id":"jnj","symbol":"JNJ","token":"JNJ","name":"Johnson & Johnson","type":"stock","mint":"JNJg1znKdF712Phe7L7z52AATAvEjEytBdN2w8Lnh1Y","issuer":"Backpack","cik":200406,"auditTier":"thin","auditReserveUsd":37381,"auditDeviationPct":0.531,"coingeckoCoinId":"johnson-johnson-backpack-securities"},
 {"id":"bull","symbol":"BULL","token":"BULL","name":"Webull Corporation","type":"stock","mint":"BULL151gUXcFV5wXEUqu9Am2L7Qt4bTJRLRuAUjkcspC","issuer":"Backpack","cik":1866364,"auditTier":"thin","auditReserveUsd":34617,"auditDeviationPct":-0.935,"coingeckoCoinId":"webull-corporation-class-a-ordinary-shares-backpack-securities"},
 {"id":"be","symbol":"BE","token":"BE","name":"Bloom Energy","type":"stock","mint":"BEBVfXZ8uCxRBuunEbW9wcq9r7W9ySNo14oJBJkDgpZx","issuer":"Backpack","cik":1664703,"auditTier":"thin","auditReserveUsd":34069,"auditDeviationPct":-0.071,"coingeckoCoinId":null},
 {"id":"dell","symbol":"DELL","token":"DELL","name":"Dell Technologies","type":"stock","mint":"DELL2aRKQz7DMq5DrKLtkn47ZCnbxXPZXrSGbkmd13wy","issuer":"Backpack","cik":1571996,"auditTier":"thin","auditReserveUsd":31136,"auditDeviationPct":-0.041,"coingeckoCoinId":"dell-technologies-backpack-securities"},
 {"id":"rivn","symbol":"RIVN","token":"RIVN","name":"Rivian Automotive","type":"stock","mint":"RcZmt84VMJv9bDhKqmw1uWDahYrUT468VwAChTnfD8p","issuer":"Backpack","cik":1874178,"auditTier":"thin","auditReserveUsd":29359,"auditDeviationPct":0.032,"coingeckoCoinId":"rivian-automotive-backpack-securities"},
 {"id":"mgm","symbol":"MGM","token":"MGM","name":"MGM Resorts International","type":"stock","mint":"MGMuubtUEirmkhfEQdmGUh4pr7HuUdMWcZXFtpPbVJD","issuer":"Backpack","cik":789570,"auditTier":"thin","auditReserveUsd":27491,"auditDeviationPct":0.054,"coingeckoCoinId":"mgm-resorts-international-backpack-securities"},
 {"id":"luv","symbol":"LUV","token":"LUV","name":"Southwest Airlines Co.","type":"stock","mint":"LUV9GB51PNZNRyzzyYK3rtqFfvDvWtRiXZ34wVq2HrX","issuer":"Backpack","cik":92380,"auditTier":"thin","auditReserveUsd":27225,"auditDeviationPct":0.015,"coingeckoCoinId":"southwest-airlines-co-backpack-securities"},
 {"id":"abnb","symbol":"ABNB","token":"ABNB","name":"Airbnb","type":"stock","mint":"ABNB56TteaTZG1S3DY2W8VMncQmHMvNCGaZgAba49CLP","issuer":"Backpack","cik":1559720,"auditTier":"thin","auditReserveUsd":24677,"auditDeviationPct":0.076,"coingeckoCoinId":null},
 {"id":"rum","symbol":"RUM","token":"RUM","name":"RUM Group Inc.","type":"stock","mint":"RUMsPfFZFnN1ZmGANwP7FNMJMjKH4m9RiMePrtVtLe7","issuer":"Backpack","cik":1830081,"auditTier":"thin","auditReserveUsd":20884,"auditDeviationPct":0.203,"coingeckoCoinId":"rum-group-inc-backpack-securities"},
 {"id":"dnut","symbol":"DNUT","token":"DNUT","name":"Krispy Kreme, Inc. Common Stock","type":"stock","mint":"DNUTsCvKbKwu2RM72cUuW3TD9YpzArzACcqYQssjPLSk","issuer":"Backpack","cik":1857154,"auditTier":"thin","auditReserveUsd":20639,"auditDeviationPct":-0.053,"coingeckoCoinId":"krispy-kreme-inc-common-stock-backpack-securities"},
 {"id":"wulf","symbol":"WULF","token":"WULF","name":"TeraWulf","type":"stock","mint":"WULFeyfrj1VJKD9HhRTcW8R4g5HefUA11HDEdBv2WxD","issuer":"Backpack","cik":1083301,"auditTier":"thin","auditReserveUsd":16956,"auditDeviationPct":-0.053,"coingeckoCoinId":"terawulf-backpack-securities"},
 {"id":"fly","symbol":"FLY","token":"FLY","name":"Firefly Aerospace","type":"stock","mint":"FLYRq3en8r2Z69gN3KyAnDrvnitEJNkwPYY7favinHeD","issuer":"Backpack","cik":1860160,"auditTier":"thin","auditReserveUsd":16154,"auditDeviationPct":1.302,"coingeckoCoinId":"firefly-aerospace-backpack-securities"},
 {"id":"xom","symbol":"XOM","token":"XOMx","name":"Exxon Mobil","type":"stock","mint":"XsaHND8sHyfMfsWPj6kSdd5VwvCayZvjYgKmmcNL5qh","issuer":"xStocks","cik":2115436,"auditTier":"thin","auditReserveUsd":13237,"auditDeviationPct":2.674,"coingeckoCoinId":"exxon-mobil-xstock"},
 {"id":"pep","symbol":"PEP","token":"PEPx","name":"PepsiCo","type":"stock","mint":"Xsv99frTRUeornyvCfvhnDesQDWuvns1M852Pez91vF","issuer":"xStocks","cik":77476,"auditTier":"thin","auditReserveUsd":11609,"auditDeviationPct":3.496,"coingeckoCoinId":"pepsico-xstock"},
 {"id":"unh","symbol":"UNH","token":"UNHx","name":"UnitedHealth","type":"stock","mint":"XszvaiXGPwvk2nwb3o9C1CX4K6zH8sez11E6uyup6fe","issuer":"xStocks","cik":731766,"auditTier":"thin","auditReserveUsd":10136,"auditDeviationPct":3.142,"coingeckoCoinId":"unitedhealth-xstock"},
 {"id":"wmt","symbol":"WMT","token":"WMTx","name":"Walmart","type":"stock","mint":"Xs151QeqTCiuKtinzfRATnUESM2xTU6V9Wy8Vy538ci","issuer":"xStocks","cik":104169,"auditTier":"thin","auditReserveUsd":4337,"auditDeviationPct":1.112,"coingeckoCoinId":"walmart-xstock"},
 {"id":"orcl","symbol":"ORCL","token":"ORCLx","name":"Oracle","type":"stock","mint":"XsjFwUPiLofddX5cWFHW35GCbXcSu1BCUGfxoQAQjeL","issuer":"xStocks","cik":1341439,"auditTier":"thin","auditReserveUsd":3165,"auditDeviationPct":-0.952,"coingeckoCoinId":"oracle-xstock"},
];
// Metadata-only search/pagination: zero upstream calls. Pool checks are
// layered on top in api-core.mjs for at most one small page at a time.
export function catalogPage({q='',type='',page=1,perPage=12}={}){
 const raw=String(q||'').trim().slice(0,80), query=raw.toLowerCase();
 const kind=['stock','etf'].includes(type)?type:'';
 const size=Math.min(12,Math.max(1,Number(perPage)|0||12));
 // Gate 16: an exact id or mint is that one token, never a fuzzy page.
 // q=ba used to match 73 rows and Boeing was not even on the first page,
 // so a saved/deep-linked catalog token could not be restored and a live
 // check wasted calls on 11 neighbours. Mint stays case-sensitive.
 const exact=CATALOG.filter(a=>a.mint===raw||a.id===query);
 const rows=(exact.length?exact:CATALOG).filter(a=>(!kind||a.type===kind)
  &&(exact.length||!query||(raw.length<32&&`${a.symbol} ${a.token} ${a.name} ${a.issuer}`.toLowerCase().includes(query))));
 const pages=Math.max(1,Math.ceil(rows.length/size));
 const current=Math.min(pages,Math.max(1,Number(page)|0||1));
 return {total:rows.length,page:current,pages,perPage:size,
  assets:rows.slice((current-1)*size,current*size)};
}
