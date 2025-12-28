import { create } from 'domain';
import * as util from '../../util/util';
import { adminAccess } from './adminModel';


export const AdminController = {
  access: async (req, res) => {
    try {
      console.log('ReqBody', req.body)
        const result = await adminAccess(req.body);
        res.status(200).json(result);
      } catch (e) {
          console.log('SEARCH ISSUE FORM CONTROLLER ERROR:', e);
          util.commonErrLog(e, req, res, `SEARCH ISSUE FORM`);
      }
  },
};
