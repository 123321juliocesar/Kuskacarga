import { AuthService } from '../services/auth.service';
import { endpoint, listing, listingId } from './base.controller';
import { empty } from '../dtos/common.dto';
import { contactDto, credentialsDto, profileDto, refreshDto } from '../dtos/auth.dto';
const s = new AuthService();
export const controller = {
    post_auth_registro: endpoint(credentialsDto, (a, b, id) => s.signup(b), 201),
    post_auth_login: endpoint(credentialsDto, (a, b, id) => s.login(b), 200),
    post_auth_refresh: endpoint(refreshDto, (a, b, id) => s.refresh(b), 200),
    post_auth_perfil: endpoint(profileDto, (a, b, id) => s.register(a, b), 201),
    get_auth_me: endpoint(empty, (a, b, id) => s.me(a), 200),
    patch_auth_contacto: endpoint(contactDto, (a, b, id) => s.contact(a, b), 200),
};
