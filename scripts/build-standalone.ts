import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SUBJECTS, PAST_PAPERS, OLD_PAPERS, COEFFICIENTS } from '../client/src/data';
import { VALIDATED_QUESTIONS } from '../client/src/validatedBank';
import { COURSES } from '../client/src/courses';
import { KNOWLEDGE } from '../client/src/knowledge';
import { CHAPTER_RADAR, TEACHER_MIND, SOURCE_INDEX } from '../client/src/radar';
import { buildStandaloneHtml } from '../client/src/standalone';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const image = (name: string) => 'data:image/webp;base64,' + fs.readFileSync(path.join(root,'client/src/assets',name+'.webp')).toString('base64');
const data = { subjects:SUBJECTS, questions:VALIDATED_QUESTIONS, courses:COURSES, knowledge:KNOWLEDGE,
  radar:CHAPTER_RADAR, teacherMind:TEACHER_MIND, sourceIndex:SOURCE_INDEX, coefficients:COEFFICIENTS,
  pastPapers:PAST_PAPERS, oldPapers:OLD_PAPERS, images:{prizer:image('prizer'),prizie:image('prizie'),prizerFace:image('prizer-face'),prizieFace:image('prizie-face')},
  outfits:[], exportedOn:'2026-12-29' };
fs.mkdirSync(path.join(root,'artifacts'),{recursive:true});
const html=buildStandaloneHtml(data);
fs.writeFileSync(path.join(root,'artifacts/prize2pride-offline.html'),html);
if (fs.existsSync(path.join(root,'dist'))) fs.writeFileSync(path.join(root,'dist/prize2pride-offline.html'),html);
for(const [name,value] of Object.entries({exercises:VALIDATED_QUESTIONS,courses:COURSES,knowledge:KNOWLEDGE,subjects:SUBJECTS,radar:{chapters:CHAPTER_RADAR,teacherMind:TEACHER_MIND,sources:SOURCE_INDEX},coefficients:COEFFICIENTS})) {
  fs.writeFileSync(path.join(root,'artifacts',name+'.json'),JSON.stringify(value)+'\n');
}
console.log(`Standalone: ${VALIDATED_QUESTIONS.length} unique exercises, ${Object.keys(COURSES).length} written courses, ${(Buffer.byteLength(html)/1024/1024).toFixed(2)} MiB`);
