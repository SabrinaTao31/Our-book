import test from 'node:test';import assert from 'node:assert/strict';
import {validateBook} from '../model.js';import {defaultBook} from '../config.js';
const sample=()=>structuredClone(defaultBook);
test('la démo se valide et garde tous ses souvenirs uniques',()=>{const b=validateBook(sample());assert.equal(b.chapters.length,3);assert.equal(new Set(b.chapters.flatMap(c=>c.photos.map(p=>p.id))).size,4);});
test('les réponses d’un choix doivent exister',()=>{const b=sample();b.chapters[1].answer='autre';assert.throws(()=>validateBook(b),/bonne réponse/);});
test('le classement ne peut pas omettre une étape',()=>{const b=sample();b.chapters[2].answer='Explorer|Rentrer';assert.throws(()=>validateBook(b),/chaque proposition/);});
test('les fichiers importés refusent les URL exécutables et identifiants doubles',()=>{const b=sample();b.chapters[0].photos[0].src='javascript:alert(1)';assert.throws(()=>validateBook(b),/format/);const c=sample();c.chapters[1].id=c.chapters[0].id;assert.throws(()=>validateBook(c),/unique/);});
test('le contenu exporté peut être réimporté sans perte',()=>{const b=sample();b.title='Notre album';b.chapters[0].photos[0].note='Un mot personnel ♥';const result=validateBook(JSON.parse(JSON.stringify(b)));assert.equal(result.title,b.title);assert.equal(result.chapters[0].photos[0].note,b.chapters[0].photos[0].note);});
