import Store from '../../node_modules/neo.mjs/src/data/Store.mjs';

/**
 * Source-backed projection shares authoritative records, but 14.3.0 sourceId mirrors collection
 * membership, not source record/rowsChange notifications. Bridge committed notifications to
 * each view's native store event path; no copied quotes, model mutation or new feed.
 */
class QuoteProjection extends Store {
    static config = {className:'Neo.examples.rxdbInventory.QuoteProjection'};
    afterSetSourceId(value, oldValue) {
        if(oldValue) {
            let old=Neo.get(oldValue);
            old?.un('rowsChange',this.onSourceRowsChange,this);
            old?.un('recordChange',this.onSourceRecordChange,this);
        }
        super.afterSetSourceId(value,oldValue);
        const source=this.getSource();
        if(source) {
            source.on('rowsChange',this.onSourceRowsChange,this);
            source.on('recordChange',this.onSourceRecordChange,this);
        }
    }
    onSourceRowsChange({fields,keys}) {
        // Root sealed the batch. The membership/sort state remains local to each projection.
        const changes=fields.map(name=>({name}));
        if(this.shouldReapplyFilters(null,changes)) this.filter();
        if(keys.some(key=>{const record=this.getRow(key);return record&&this.shouldReapplySorters({record,fields:changes})})) this.doSort();
        this.fire('rowsChange',{fields,keys});
    }
    onSourceRecordChange(data) {
        if(!data.isBatch&&this.getRow(this.getKey(data.record))===data.record) this.onRecordChange(data);
    }
    destroy(...args) {
        const source=this.getSource();
        source?.un('rowsChange',this.onSourceRowsChange,this);
        source?.un('recordChange',this.onSourceRecordChange,this);
        super.destroy(...args)
    }
}
export default Neo.setupClass(QuoteProjection);
