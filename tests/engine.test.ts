import assert from "node:assert/strict";
import test from "node:test";
import { assets, byMint } from "../src/lib/registry";
import { evaluate, formatRawBalance } from "../src/lib/engine";

const tessera=assets.find(a=>a.id==="tessera-spacex-tokenized-share")!;
test("exact mint cannot inherit rights by symbol",()=>{assert.equal(byMint(tessera.mint)?.id,tessera.id);assert.equal(byMint("FakeMintWithTSPACEXSymbol"),undefined)});
test("liquidity event alone does not open redemption",()=>{const result=evaluate(tessera,{divestment:"verified",proceedsReceived:"not_verified",announcedStart:null,evidenceIds:["event"],termsVersion:"2026-12-11"});assert.equal(result.state,"conditions_unresolved");assert.equal(result.deadline,null)});
test("conflict blocks action",()=>{const result=evaluate(tessera,{divestment:"conflicting",proceedsReceived:"verified",announcedStart:"2026-12-01T00:00:00Z",evidenceIds:[],termsVersion:"2026-12-11"});assert.equal(result.state,"evidence_conflicting")});
test("verified window opens and closes deterministically",()=>{const event={divestment:"verified" as const,proceedsReceived:"verified" as const,announcedStart:"2026-12-01T15:00:00Z",evidenceIds:["announcement"],termsVersion:"2026-12-11"};assert.equal(evaluate(tessera,event,new Date("2026-12-12T00:00:00Z")).state,"window_open");assert.equal(evaluate(tessera,event,new Date("2027-05-01T00:00:00Z")).state,"window_closed")});
test("raw balances retain decimal precision",()=>{assert.equal(formatRawBalance("1000000001",9),"1.000000001");assert.throws(()=>formatRawBalance("x",9))});
test("Tessera deadline follows Panama closing hour",()=>{const event={divestment:"verified" as const,proceedsReceived:"verified" as const,announcedStart:"2026-12-01T15:00:00Z",evidenceIds:["announcement"],termsVersion:"2026-12-11"};const result=evaluate(tessera,event,new Date("2026-12-02T00:00:00Z"));assert.equal(result.deadline,"2027-03-02T03:00:00.000Z")});
