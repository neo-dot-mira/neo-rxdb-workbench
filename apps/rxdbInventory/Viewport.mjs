import BaseViewport from '../../node_modules/neo.mjs/src/container/Viewport.mjs';
import Workspace from './Workspace.mjs';
class Viewport extends BaseViewport {
    static config={className:'Neo.examples.grid.rxdbInventory.Viewport',layout:{ntype:'vbox',align:'stretch'}};
    async onConstructed(){super.onConstructed();const url=await Neo.Main.getByPath({path:'document.URL',windowId:this.windowId});
        if(this.isDestroyed)return;
        if(new URL(url).searchParams.has('tearout')){this.addCls('tear-out-target');return}
        this.add(Workspace.takeRetained(this.windowId)??{module:Workspace,flex:1});}
}
export default Neo.setupClass(Viewport);
