import Button from '../../node_modules/neo.mjs/src/button/Base.mjs';
import StatusSearchToolbar from './StatusSearchToolbar.mjs';
import GridContainer from '../../node_modules/neo.mjs/src/grid/Container.mjs';
class QuoteGrid extends GridContainer {
    static config = {
        className: 'Neo.examples.rxdbInventory.QuoteGrid',
        cls: ['rxdb-inventory-grid'],
        rowHeight: 40,
        searchToolbar: {module: StatusSearchToolbar},
        body: {bufferColumnRange: 1},
        view: {bufferRowRange: 4},
        columns: [
            {dataField: 'symbol', text: 'Symbol', width: 175},
            {dataField: 'price', text: 'Price (cents)', width: 140, type: 'animatedChange'},
            {dataField: 'revision', text: 'Revision', width: 130},
            {dataField: 'id', text: 'Commit', width: 135, type: 'component', component: ({record, store}) => ({module: Button, text: '+1', handler: () => store.getSource().bump(record.symbol)})}
        ]
    };
}
export default Neo.setupClass(QuoteGrid);
