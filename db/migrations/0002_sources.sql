INSERT INTO source_documents(id, organization, title, url, asset_ids) VALUES
 ('tessera-terms', 'Tessera Works Foundation', 'Tessera Terms', 'https://terms.tessera.pe/', ARRAY['tessera-spacex-tokenized-share','openai-tessera-pre-ipo','tessera-kalshi-tokenized-share']),
 ('tessera-blog', 'Tessera', 'Issuer announcement index', 'https://blog.tessera.pe/', ARRAY['tessera-spacex-tokenized-share','openai-tessera-pre-ipo','tessera-kalshi-tokenized-share']),
 ('prestocks-openai', 'PreStocks', 'OpenAI PreStocks', 'https://prestocks.com/openai', ARRAY['openai-prestocks-2'])
ON CONFLICT (id) DO NOTHING;
