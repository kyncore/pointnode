import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import Handlebars from 'handlebars';
import { BaseInfoData } from '../src/models/base_info.model';


type PaymentCompleteMailParams = {
  email: string;
  store_name: string;
  user_name: string;
  user_id: string;
  amount: number;
  transaction_id: string;
  transaction_date: string;
}

type ChargeCompleteMailParams = {
  email: string;
  user_name: string;
  transaction_id: string;
  gift_purchase_date: string;
  amount: number;
  campaign_amount: number;
  issue_amount: number;
}

type sendForgetPasswordMailParams = {
  // [key: string]: any;
  email: string;
  name: string;
  new_password: string;
}


export class EmailService {


  static transporter: any;
  static baseInfo: BaseInfoData | null = null;


  static {
    EmailService.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587', 10),
        secure: false,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD
        }
    });
    
  }

  private static templateCache = new Map<string, HandlebarsTemplateDelegate>();


  private static loadTemplate(templateName: string): HandlebarsTemplateDelegate {
    // Check cache first
    if (this.templateCache.has(templateName)) {
      return this.templateCache.get(templateName)!;
    }

    // Load from file
    const templatePath = path.join(__dirname, `../template/${templateName}.hbs`);
    const templateSource = fs.readFileSync(templatePath, 'utf-8');
    const compiled = Handlebars.compile(templateSource);

    // Cache it
    this.templateCache.set(templateName, compiled);
    return compiled;
  }

  /**
   * Render a template with data
   */
  static renderTemplate(templateName: string, data: any): string {
    const template = this.loadTemplate(templateName);
    return template(data);
  }

  // static async sendStorePaymentCompleteMail(storePaymentCompleteMailParams: PaymentCompleteMailParams, mailHistoryModel: MailHistoryModel) { 
  //   console.log(`Preparing to send payment complete email to store ${storePaymentCompleteMailParams.email} for transaction ID: ${storePaymentCompleteMailParams.transaction_id}`);
  //   if (!this.baseInfo) {
  //     this.baseInfo = await BaseInfoSingleton.getBasicData();
  //   }
  //   const html = this.renderTemplate('store_payment_complete_mail', storePaymentCompleteMailParams);
    
  //   const sendEmailPromise = EmailService.transporter.sendMail({
  //     from: `しまぽ通貨 <${this.baseInfo.email03}>`,
  //     to: storePaymentCompleteMailParams.email,
  //     subject: '【しまぽ通貨事務局】支払い完了メール ',
  //     html,
  //     replyTo: this.baseInfo.email04,
  //   });


  //   const saveEmailPromise =  mailHistoryModel.saveMailHistory(
  //     storePaymentCompleteMailParams.transaction_id as unknown as number,
  //     null,
  //     '【しまぽ通貨事務局】支払い完了メール ',
  //     html);
    
  //   const [result, insertId] = await Promise.all([sendEmailPromise, saveEmailPromise]);


  //   console.log('Email sent:', result);
  // }


  // static async sendForgetPasswordMail(params: sendForgetPasswordMailParams) {
  //   try {
  //     // console.log(`Preparing to send forgot password email to ${email} with reset URL: ${url} and new password: ${new_password}`);
  //     if (!this.baseInfo) {
  //       this.baseInfo = await BaseInfoSingleton.getBasicData();
  //     }

  //     const { email, name, new_password } = params;

  //     console.log(`Preparing to send forgot password email to ${email} with new password: ${new_password}`);
      
  //     const html = this.renderTemplate('forgot_mail', {
  //       name,
  //       new_password,
  //       url: process.env.HTTP_USER_URL
  //     });

  //     const result = await EmailService.transporter.sendMail({
  //       from: `"しまぽ通貨事務局" <${this.baseInfo.email03}>`, 
  //       to: `"${name}" <${email}>`,
  //       // subject: '【しまぽ通貨加盟店】パスワード再発行通知',
  //       subject: '【電子しまぽ】電子しまぽ 仮パスワード再発行のお知らせ',
  //       replyTo: this.baseInfo.email02,
  //       html
  //     });
      
  //     console.log('Email sent:', result);

  //   } catch (error) {
  //     console.error('Error sending forgot password email:', error);
  //     throw error;
  //   }

  // }


  // static async sendUserPaymentCompleteMail(sendUserPaymentCompleteMailParams: PaymentCompleteMailParams, mailHistoryModel: MailHistoryModel) { 
  //   console.log(`Preparing to send payment complete email to ${sendUserPaymentCompleteMailParams.email} for transaction ID: ${sendUserPaymentCompleteMailParams.transaction_id}`);
  //   const html = this.renderTemplate('user_payment_complete_mail', sendUserPaymentCompleteMailParams);
  //   if (!this.baseInfo) {
  //     this.baseInfo = await BaseInfoSingleton.getBasicData();
  //   }
    
  //   const sendEmailPromise =  EmailService.transporter.sendMail({
  //     from: `しまぽ通貨 <${this.baseInfo.email03}>`,
  //     to: sendUserPaymentCompleteMailParams.email,
  //     subject: '【しまぽ通貨事務局】支払い完了メール ',
  //     replyTo: this.baseInfo.email04,
  //     html
  //   });

  //   const saveEmailPromise =  mailHistoryModel.saveMailHistory(
  //     sendUserPaymentCompleteMailParams.transaction_id as unknown as number,
  //     null,
  //     '【しまぽ通貨事務局】支払い完了メール ',
  //     html);
    
  //   const [result, insertId] = await Promise.all([sendEmailPromise, saveEmailPromise]);
    
  //   console.log('Email sent:', result);
  // }

  // static async sendUserChargeCompleteMail(sendUserChargeCompleteMailParams: ChargeCompleteMailParams) { 
  //   console.log(`Preparing to send payment complete email to ${sendUserChargeCompleteMailParams.email} for transaction ID: ${sendUserChargeCompleteMailParams.transaction_id}`);
  //   const html = this.renderTemplate('user_charge_complete_mail', sendUserChargeCompleteMailParams);

  //   if (!this.baseInfo) {
  //     this.baseInfo = await BaseInfoSingleton.getBasicData();
  //   }
    
  //   const result = await EmailService.transporter.sendMail({
  //     from: `しまぽ通貨 <${this.baseInfo.email03}>`,
  //     to: sendUserChargeCompleteMailParams.email,
  //     subject: `【しまぽ通貨事務局】しまぽ通貨 ${sendUserChargeCompleteMailParams.amount} の購入完了のお知らせ（取引ID： ${sendUserChargeCompleteMailParams.transaction_id}）`,
  //     replyTo: this.baseInfo.email04,
  //     html
  //   });
  
  //   console.log('Email sent:', result);
  // }


  // static async sendLoginEmail(name: string, password_change_flg: boolean, password: string, email: string) { 
  //   try {
  //     console.log(`Preparing to send login info email to ${email} with password: ${password}`);
  //     if (!this.baseInfo) {
  //       this.baseInfo = await BaseInfoSingleton.getBasicData();
  //     }
      
  //     const html = this.renderTemplate('login_info', {
  //       name,
  //       url: process.env.MY_PAGE_URL,
  //       password_change_flg,
  //       password
  //     });

  //     const result = await EmailService.transporter.sendMail({
  //       from: `"しまぽ通貨事務局" <${this.baseInfo.email03}>`, 
  //       to: `"${name}" <${email}>`,
  //       subject: '【電子しまぽ】電子しまぽ会員登録完了のお知らせ',
  //       replyTo: this.baseInfo.email02,
  //       html
  //     });
      
  //     console.log('Email sent:', result);

  //   } catch (error) {
  //     console.error('Error sending login info email:', error);
  //     throw error;
  //   }

  // }

  /**
   * Send OTP email
   */
  // static async sendOtpEmail(email: string, name: string, otp: string, isRegistration: boolean) {

  //   try {
  //     console.log(`Preparing to send OTP email to ${email} with OTP: ${otp}`);
  //     if (!this.baseInfo) {
  //       this.baseInfo = await BaseInfoSingleton.getBasicData();
  //     }
  //     // console.log('Base Info for OTP Email:', this.baseInfo);

  //     const html = this.renderTemplate('otp', {
  //       name,
  //       register_flg: isRegistration,
  //       otp
  //     });
    
  //     const result = await EmailService.transporter.sendMail({
  //       from: `"しまぽ通貨事務局" <${this.baseInfo.email03}>`, // should be from baseinfo
  //       to: `"${name}" <${email}>`,
  //       subject: '【電子しまぽ】メールアドレス認証コードのお知らせ',
  //       replyTo: this.baseInfo.email02,
  //       html
  //     });
      
  //     console.log('Email sent:', result);


  //   } catch (error) {
  //     console.error('Error sending otp email:', error);
  //     throw error;
  //   }
  // }
}

export default EmailService