

import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { Messages } from './Messages';
// import { firebaseHttpApi } from './noti_util';


dayjs.extend(utc);
dayjs.extend(timezone);


type NotiBody = 
    {
        to: any,
        notification: { title: any, body: any },
        data?: { [key: string]: any }
    }

export const changeUserAuthErrorMessage = (reason, target = null) :string => { 
      

    let errorMessages: any = {
        wrong_document: '指定された公的身分証ではない',
        blurred: '不鮮明のため読み取れない',
        partly_hidden: '隠れ・破損などのため読み取れない',
        missing_issuer: '発行者の記載がない',
        missing_address: '住所の記載がない（パスポート・健康保険証・在留カード・特別永住者証明書のみ）',
        expired: '有効期限が切れている',
        contains_individual_number: 'マイナンバーが含まれている',
        address_is_not_specified: '手書きで住所が2箇所記載されており、打ち消し線がない',
        copy_or_scanned_data: 'カラー・白黒コピー・スキャンである',
        out_of_frame: '公的身分証が外に出ている（改正犯罪収益移転防止法準拠のプランのみ）',
        missing_thickness: '厚みがない（改正犯罪収益移転防止法準拠のプランのみ）',
        mismatched_data: '確認書類と一致しない',
        signature_verification_failed: '署名検証に失敗した',
        other: 'その他'
    };

    if (target === 'selfie') {
        errorMessages = {
            mismatched_data: '確認書類と一致しない',
            partly_hidden : 'サングラス・帽子などで顔が隠れている',
            no_face : '顔がない',
            not_hold_document : '公的身分証を手に持っていない',
            mismatched_face : 'セルフィーと公的身分証の顔写真が一致しない',
            facial_blocklist_matched : 'セルフィーが「顔のブロックリスト」と一致する',
            failed_randomness_check : 'その場で撮影されたことの証明が不十分（改正犯罪収益移転防止法準拠のプランのみ）',
            other : 'その他'
        };
    }


    if (errorMessages[reason]) {
        return errorMessages[reason];
    }

    return reason;

}

export const _isTestUser = (phone_no?: string, email?: string): boolean => {
    return (phone_no && phone_no.includes("000000")) || (email && email.includes("test"));
}
    

export const pushNotiToSingleUser = async (token, title, message, isOpenNotiPage = false, isLogout = false) => {

    const axios = require('axios');

    let body: NotiBody = {
        to: token,
        notification: {
            title: title,
            body: message
        }
    };

    if (isLogout) {
        body.data = {
            'show_noti_flg': '998'
        }
    }

    let headers = {
        "Content-Type": "application/json",
        "Authorization": ['key', process.env.FIREBASE_SERVER_KEY].join('=')
    };

    let res = await axios.post('https://fcm.googleapis.com/fcm/send', body, { headers: headers });
    console.log("Noti Response - ", res);
    return res;

}


export const generateLotteryExpDate = (): Date => {
    const currentYear = dayjs().year();
    const expireAt = dayjs(`${currentYear}-03-31 23:59:59`);
    return expireAt.toDate();
};

export const currentDateTime = () => {
   return dayjs().tz('Asia/Tokyo').toDate();
}

export const currentDateTimeStr = (format: string) => {
//  return dayjs().tz('Asia/Tokyo').format('YYYY-MM-DD HH:mm:ss');
    return dayjs.tz(dayjs(), 'Asia/Tokyo').format(format);
};

/**
 * Compares two dates. Returns -1 if a < b, 0 if a == b, 1 if a > b.
 * Accepts Date objects or date strings (any format supported by dayjs).
 */
export function dateCompare(a: string | Date, b: string | Date): number {
    const dateA = dayjs(a);
    const dateB = dayjs(b);
    if (dateA.isBefore(dateB)) return -1;
    if (dateA.isAfter(dateB)) return 1;
    return 0;
}

export const floorPlus = (value, precision, onlyPositiveNumber = true) => {
  const factor = Math.pow(10, precision);
  // Truncate to the specified precision
  let result = Math.floor(value * factor) / factor;
  if (result < 0 && onlyPositiveNumber) {
    result = 0;
  }
  return result;
}


export function getApprovedExpireDate(): Date {
    const now = dayjs();
    const currentMonth = now.month() + 1; // dayjs months are 0-based
    let expireDate: dayjs.Dayjs;
    if (currentMonth > 3) {
        expireDate = dayjs(`${now.year() + 1}-03-31 23:59:59`);
    } else {
        expireDate = dayjs(`${now.year()}-03-31 23:59:59`);
    }
    return expireDate.toDate();
}

export const BumpExpireDate = () => {
  const currentDate = dayjs();
  const futureDate = currentDate.add(180, 'day');
  const march31 = dayjs(`${futureDate.year()}-03-31`);
  const diffDays = march31.diff(futureDate, 'day');

  if (diffDays > -181 && diffDays < 0) {
    return march31.format('YYYY-MM-DD 00:00:00');
  }
  return futureDate.format('YYYY-MM-DD 00:00:00');
}


export const addSecond = (date, seconds) => {
    return dayjs(date).add(seconds, 'second').toDate();
}

export const addMinute = (date, minutes) => {
    return dayjs(date).add(minutes, 'minute').toDate();
}

export const lotteryExpireDateTime = (date, days) => {
    return dayjs(date).add(days, 'day').toDate();
}

export const diffMinutes = (startDate: Date, endDate: Date): number => {
    const msDiff = endDate.getTime() - startDate.getTime();
    return msDiff / (1000 * 60); // milliseconds to minutes
};

export const diffSeconds = (startDate: Date, endDate: Date): number => {
    const msDiff = endDate.getTime() - startDate.getTime();
    return msDiff / 1000; // milliseconds to seconds
};

export const diffHours = (startDate: Date, endDate: Date): number => {
    const msDiff = endDate.getTime() - startDate.getTime();
    return msDiff / (1000 * 60 * 60); // milliseconds to hours
};

export const addMinutes = (date, minutes) => {
    return dayjs(date).add(minutes, 'minute').toDate();
}

export function formatGiftCardExpiry(dateStr: string): string {
  const date = dayjs(dateStr, 'YYYYMMDD');
  return date.isValid() ? date.format('YYYY/MM/DD') : '';
}


export const isValidExpDate = (card: { date_of_expiry: string }): boolean => {
  const expireDate = dayjs(card.date_of_expiry, 'YYYYMMDD');
  if (!expireDate.isValid()) return false;
  const today = dayjs();
  return expireDate.isSame(today, 'day') || expireDate.isAfter(today, 'day');
}

export const addMinutesToTimestamp  = (minutes : number) => {
    const now = new Date(); // Get current date and time
    now.setMinutes(now.getMinutes() + minutes); // Add 5 minutes
    return now.getTime().toString();
}




export const setHeader = (res) => {
    res.set({
        'Content-Security-Policy': "Include default-src 'self'",
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
        'X-XSS-Protection': 1,
        'Content-Type': 'application/json',
        'X-Content-Type-Options': 'nosniff'
    });
}






export const commonErrLog = (e, req, res, prefix, isParam = true, isAuth = true) => {
    
    if (isParam) {
        console.log(`${prefix} ERR PARAM - `, req.body);
    }
    if (Messages[e]) {
        console.log(`${prefix} ERR CODE - `, e);
        res.status(200).json(Messages[e]);
    } else {
        //   console.log("FATAL ERROR 500");
        console.log(`${prefix} UNKN ERRC 500`);
        console.log(`${prefix} UNKN ERR - `, e);
        res.status(500).json(Messages[500]);
    }
}

export const rethrowErrLog = (e, prefix, params = null) => {
    if (Messages[e]) {
        console.log(`${prefix} ERRC `, e);
        console.log(`${prefix} ERR PARAM - ${params}`);
        throw e;
    } else {
        //   console.log("FATAL ERROR 500");
        console.log(`${prefix} UNKN ERRC 500`);
        console.log(`${prefix} UNKN ERR - `, e);
        console.log(`${prefix} UNKN ERR PARAM - ${params}`);
        throw 500;
    }
}


export const logFunc =(req, res, next) => {

  console.log('--- Incoming Request ---');
  console.log('Method:', req.method);
  console.log('URL:', req.originalUrl);
  console.log('Context:', req.requestContext);
  
//   console.log('Headers:', JSON.stringify(req.headers, null, 2));
//   console.log('Body:', JSON.stringify(req.body, null, 2));
  console.log('-------------------------');

  // Intercept res.send to log outgoing response
  const originalSend = res.send;
  res.send = function (body) {
    // console.log('--- Outgoing Response ---');
    // console.log('Status:', res.statusCode);
    // console.log('Body:', typeof body === 'object' ? JSON.stringify(body, null, 2) : body);
    // console.log('-------------------------');
    return originalSend.call(this, body);
  };

  next();
};
