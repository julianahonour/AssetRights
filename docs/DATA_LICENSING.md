# CoinGecko data use

Reviewed 12 December 2026 against [CoinGecko's API licensing explanation](https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses), [API terms](https://www.coingecko.com/en/api_terms), and [attribution guide](https://brand.coingecko.com/resources/attribution-guide).

AssetRights uses an Analyst API key only on its server. The public product displays CoinGecko reference market values with source attribution. The exact-mint assessment API returns rights, evidence, blockchain observations, and CoinGecko coverage metadata; it omits raw market price and liquidity fields. It does not accept arbitrary CoinGecko paths or reveal the key.

The wallet endpoint serves the first-party read-only wallet experience and currently includes CoinGecko-derived holding reference values. The standard commercial license's redistribution boundary needs confirmation before third parties are invited to reuse those values through the Developer API. Until that is resolved, the documented external integration should use rights and evidence assessments, not wallet market data or raw CoinGecko fields. No unrestricted market data feed or bulk export is offered.

The website footer links the required “Data provided by CoinGecko” attribution to CoinGecko's API page. Prices, liquidity, and wallet reference values are neither executable proceeds nor contractual redemption amounts. Cached market requests refresh after 60 seconds; wallet requests are not cached by AssetRights.
