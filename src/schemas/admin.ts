import { z } from 'zod';

const spaceStringCheck = (title: string) =>
  stringCheck(title).refine(
    (val) => !/^[ 　\t\r\n]+$/.test(val),
    { message: `${title}にスペース、タブ、改行は含めないで下さい。` }
  );

const stringCheck = (title: string) =>
  z.string({
    error: (iss) =>
      iss.input === undefined ? `${title}が入力されていません。` : "入力が無効です。",
  });

const numberInputCheck = (title: string) =>
  z.number({
    error: (iss) =>
      iss.input === undefined ? `${title}が入力されていません。` : "入力が無効です。",
  });

const numberSelectCheck = (title: string) =>
  z.number({
    error: (iss) =>
      iss.input === undefined ? `${title}が選択されていません。` : "入力が無効です。",
  });


export const AdminSchema = z.object({
  access_key: stringCheck("Key")
});