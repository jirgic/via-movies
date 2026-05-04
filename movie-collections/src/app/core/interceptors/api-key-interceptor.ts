import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export const apiKeyInterceptor: HttpInterceptorFn = (req, next) => {
  const apiKeyReq = req.clone({
    headers: req.headers.set('Authorization', 'Bearer ' + environment.apiKey),
  });
  return next(apiKeyReq);
};
