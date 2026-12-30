import Container from '../../node_modules/neo.mjs/src/container/Base.mjs';
import DockWorkspace from '../../node_modules/neo.mjs/src/dashboard/dock/Workspace.mjs';
import StateProvider from '../../node_modules/neo.mjs/src/state/Provider.mjs';
import Feed from './Feed.mjs';
import Quote from './Quote.mjs';
import QuoteProjection from './QuoteProjection.mjs';
import QuoteGrid from './QuoteGrid.mjs';

class Workspace extends DockWorkspace {
    static config = {
        className: 'Neo.examples.rxdbInventory.Workspace',
        cls: ['rxdb-workspace'],
        enableDockTearOutLifecycle: true,
        stateProvider: {module: StateProvider, stores: {
            feed: {module: Feed},
            left: {module: QuoteProjection, model: Quote, sourceId: 'feed', keyProperty: 'id'},
            right: {module: QuoteProjection, model: Quote, sourceId: 'feed', keyProperty: 'id'}
        }},
        panes: {
            left: {module: Container, layout:{ntype:'vbox',align:'stretch'}, header: {text: 'Filtered local inventory'}, closable: false, items:[{module: QuoteGrid, cls: ['rxdb-inventory-grid','left-grid'], flex:1, bind:{store:'stores.left'}}]},
            right: {module: Container, layout:{ntype:'vbox',align:'stretch'}, header: {text:'All local inventory'}, closable: false, items:[{module: QuoteGrid, cls:['rxdb-inventory-grid','right-grid'], flex:1, bind:{store:'stores.right'}}]}
        },
        zones: {center: {orientation: 'horizontal', sizes: [0.5, 0.5], children: [{items: ['left']}, {items: ['right']}]}}
    };
    getDockProjectionOptions() {return {...super.getDockProjectionOptions(), crossWindowSortGroup: this.id}}
}
export default Neo.setupClass(Workspace);
