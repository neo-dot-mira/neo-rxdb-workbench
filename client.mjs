import {createRxDatabase} from 'rxdb';
import {getRxStorageDexie} from 'rxdb/plugins/storage-dexie';

const schema = {
  title:'Local inventory', version:0, primaryKey:'symbol', type:'object',
  properties:{symbol:{type:'string',maxLength:20},price:{type:'integer'},revision:{type:'integer'}},
  required:['symbol','price','revision'],additionalProperties:false
};

// One ordinary OSS Dexie-backed database, hosted in Neo's existing App Worker.
// Nothing uses the separately distributed RxStorage worker plugin.
export class QuoteSession {
  connectCount=0; generation=0; sdk=null; sub=null; prior=new Map(); destroyed=false;
  constructor(seed, update, status) {
    this.start(seed, update, status).catch(e=>status('error',String(e)));
  }
  async start(seed, update, status) {
    this.sdk=await createRxDatabase({name:'neorxdbstudy',storage:getRxStorageDexie(),multiInstance:false});
    if (this.destroyed) {await this.sdk.close(); return;}
    await this.sdk.addCollections({quotes:{schema}});
    const collection=this.sdk.quotes;
    this.connectCount++;
    if (!(await collection.findOne('SYM-001').exec())) {
      const initial=Array.from({length:64},(_,i)=>({symbol:'SYM-'+String(i+1).padStart(3,'0'),price:10001+i,revision:0}));
      const result=await collection.bulkInsert(initial);
      if (result.error.length) throw Error('seed failure');
    }
    const query=collection.find();
    let first=true;
    this.sub=query.$.subscribe({next:docs=>{
      if(this.destroyed)return;
      const rows=docs.map(d=>({symbol:d.symbol,price:d.price,revision:d.revision}));
      if(first){first=false;for(const row of rows)this.prior.set(row.symbol,row.revision);seed(rows);status('ready','');return}
      for(const row of rows) if(this.prior.get(row.symbol)!==row.revision){
        this.prior.set(row.symbol,row.revision);this.generation++;update(row);
      }
    },error:e=>status('error',String(e))});
  }
  async bump(symbol) {
    const doc=await this.sdk.quotes.findOne(symbol).exec();
    if(!doc) throw Error('unknown synthetic item');
    await doc.incrementalModify(d=>({...d,price:d.price+1,revision:d.revision+1}));
  }
  destroy(){this.destroyed=true;this.sub?.unsubscribe();this.sdk?.close().catch(()=>{});}
}
