import test from "node:test";
import assert from "node:assert/strict";
import {engines, initial, looks, parseDocument, randomize} from "../src/data.js";
import {glassBranches, glassFields, usesGlassEngine} from "../src/glass-fields.js";
import {glassLooks, suggestedCut} from "../src/glass-looks.js";
import {cuts, cutControls, cutDefaults, applyCut, shuffleCut} from "../src/liquid-cut.js";
import {findControls, sectionMeta, sectionActive} from "../src/ui-index.js";
import {entriesForScope} from "../src/effects-navigation.js";
import {protectCategorySettings} from "../src/category-locks.js";

test("six new scalar fields work in both engine slots and leave older recipes uncut",()=>{
  assert.equal(engines.length,26);
  assert.equal(glassLooks.length,6);
  for(const {state} of looks){
    assert.equal(usesGlassEngine(state),false);
    assert.equal(glassBranches(state),"");
    assert.equal(state.cutAmount,0);
  }
  const legacy = {...initial};
  for(const key of Object.keys(cutDefaults))delete legacy[key];
  assert.deepEqual(parseDocument(legacy).state,initial);
  for(const [i,{state}] of glassLooks.entries()){
    const id=20+i;
    assert.equal(engines[id],glassFields[i].name);
    assert.equal(state.engine,id);
    assert.equal(state.cutMode,suggestedCut(id));
    assert.deepEqual(parseDocument(state).state,state);
    assert.ok(findControls(engines[id]).some(x=>x.id==="engine"));
    const secondary={...initial,secondaryEngine:id};
    assert.equal(glassBranches(secondary),"");
    secondary.blend=40;
    assert.equal(parseDocument(secondary).state.secondaryEngine,id);
    assert.equal(glassBranches(secondary),glassBranches(state));
    assert.ok(glassBranches(state).includes(glassFields[i].body));
  }
  assert.throws(()=>parseDocument({...initial,secondaryEngine:26}));
});

test("Liquid Cut finishes change only the seven sliders and profile, honor locks and stay searchable",()=>{
  const meta=sectionMeta("liquid-cut");
  assert.equal(meta.group,"Light");
  assert.ok(entriesForScope("effects").includes(meta));
  assert.deepEqual(meta.reset,["cutMode",...cutControls]);
  assert.equal(sectionActive(meta,initial),false);
  for(const {name} of cuts){
    assert.ok(findControls(name).some(x=>x.id===meta.id));
    const state=applyCut(initial,name);
    assert.equal(sectionActive(meta,state),true);
    const shuffled=shuffleCut(state,()=>.37);
    assert.notEqual(shuffled.cutMode,name);
    for(const next of [state,shuffled]){
      assert.deepEqual({...next,...cutDefaults},initial);
      assert.deepEqual(parseDocument(next).state,next);
      assert.deepEqual(protectCategorySettings(initial,next,{"Glass & refraction":true}),initial);
    }
  }
  assert.throws(()=>parseDocument({...initial,cutMode:"invalid"}));
  for(const k of cutControls)assert.throws(()=>parseDocument({...initial,[k]:101}));
});

test("Mutate keeps inactive cuts dormant, Surprise can activate them and uses engine locks",()=>{
  const subtle=randomize(initial,{},true,()=>.6);
  for(const k of Object.keys(cutDefaults))assert.equal(subtle[k],initial[k]);
  const first=glassLooks[0].state;
  const nudge=randomize(first,{},true,()=>.6);
  assert.notEqual(nudge.cutAngle,first.cutAngle);
  const surprise=randomize(first,{engine:true},false,()=>.25);
  assert.equal(surprise.engine,first.engine);
  assert.ok(surprise.cutAmount>0);
});

test("an inactive finish never removes a choice from Surprise or Weird",async()=>{
  const {fullWeirdShuffle}=await import("../src/ecosystem-randomizer.js");
  const baseRandomizer=(s,r)=>randomize(s,{},false,r);
  for(const {name} of cuts){
    const off={...initial,cutMode:name,cutAmount:0};
    const rng=()=>0.1;
    const surprise=baseRandomizer(off,rng);
    const weird=fullWeirdShuffle(off,rng,{level:"Wild",preserveCore:false,baseRandomizer});
    for(const roll of [surprise,weird]){
      assert.ok(roll.cutAmount>0);
      assert.equal(roll.cutMode,"Blown sugar");
    }
    for(const [i,cut] of cuts.entries())
      assert.equal(shuffleCut(off,()=>(i+.5)/cuts.length).cutMode,cut.name);
  }
});
