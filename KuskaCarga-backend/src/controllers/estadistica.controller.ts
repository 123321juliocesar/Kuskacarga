import { EstadisticaService } from '../services/estadistica.service';
import { endpoint, listing, listingId } from './base.controller';
import { empty } from '../dtos/common.dto';
const s = new EstadisticaService();
export const controller = {
    get_estadisticas_mercado: listing((a, p) => s.market(a, p)),
    get_estadisticas_ventas: listing((a, p) => s.sales(a, p)),
    get_estadisticas_demanda: listing((a, p) => s.demand(a, p)),
    get_dashboard: endpoint(empty, (a, b, id) => s.dashboard(a), 200),
};
