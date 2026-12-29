import {test} from 'node:test';
import assert from 'node:assert/strict';
import {retrieveKnowledge} from '../client/src/knowledge';
import {embeddedChat} from '../shared/tutor';
test('named logarithm lesson wins over incidental logarithm keywords in limits',()=>{
  assert.equal(retrieveKnowledge('Explique-moi le logarithme',[],1)[0]?.chapter,'Fonction logarithme ln');
  const r=embeddedChat({language:'fr',teacher:'both',message:'Explique-moi le logarithme',context:{}});
  assert.equal(r.lesson?.title,'Fonction logarithme ln');
});
test('explicit chapter request is stronger than unrelated weak-chapter boosting',()=>{
  const hit=retrieveKnowledge('Nombres complexes',[{subject:'maths',chapter:'Limites & continuité'}],1)[0];
  assert.equal(hit?.chapter,'Nombres complexes');
});
