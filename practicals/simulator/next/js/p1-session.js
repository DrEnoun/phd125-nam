/* Molecular model practical: the notebook. It keeps which parts are done. */
const P1={load(){P1.s=store.get('p1',null)||{done:{}};return P1.s},save(){store.set('p1',P1.s)}};
BOOKS.push(P1);
