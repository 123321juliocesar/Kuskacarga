import { EstadisticaRepository } from '../repositories/estadistica.repository';
import { Actor, Page } from '../utils/types';
export class EstadisticaService {
    constructor(private r = new EstadisticaRepository()) { }
    market(_a: Actor, p: Page) { return this.r.market(p); }
    sales(_a: Actor, p: Page) { return this.r.sales(p); }
    demand(_a: Actor, p: Page) { return this.r.demand(p); }
    dashboard(a: Actor) { return this.r.dashboard(a); }
}
