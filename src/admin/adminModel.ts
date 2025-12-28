

import { Messages } from "../../util/Messages";
import { AdminSchema } from "../schemas/admin";
import {formatZodError} from "../../util/schema_util";

export const adminAccess = async (params:any) => {

    try {
       const parseResult = AdminSchema.strict().safeParse(params);
        if (!parseResult.success) {
            let errorData = formatZodError(parseResult.error);
            return {...Messages[400], data: errorData };
        }

        parseResult.data;

        return {...Messages[200], data: {
            "access_token": ""
        }};
    } catch (e) {
        throw e
    }
}


