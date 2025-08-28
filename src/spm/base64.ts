/**
 * Base64 编码解码工具类
 */
export class Base64 {
  private static readonly chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';

  /**
   * Base64 编码
   * @param input 待编码的字符串
   * @returns 编码后的字符串
   */
  static encode(input: string): string {
    let output = '';
    let chr1: number, chr2: number, chr3: number;
    let enc1: number, enc2: number, enc3: number, enc4: number;
    let i = 0;

    const utf8Encode = (str: string): string => {
      return unescape(encodeURIComponent(str));
    };

    input = utf8Encode(input);

    while (i < input.length) {
      chr1 = input.charCodeAt(i++);
      chr2 = input.charCodeAt(i++);
      chr3 = input.charCodeAt(i++);

      enc1 = chr1 >> 2;
      enc2 = ((chr1 & 3) << 4) | (chr2 >> 4);
      enc3 = ((chr2 & 15) << 2) | (chr3 >> 6);
      enc4 = chr3 & 63;

      if (isNaN(chr2)) {
        enc3 = enc4 = 64;
      } else if (isNaN(chr3)) {
        enc4 = 64;
      }

      output += this.chars.charAt(enc1) + this.chars.charAt(enc2) + 
                this.chars.charAt(enc3) + this.chars.charAt(enc4);
    }

    return output;
  }

  /**
   * Base64 解码
   * @param input 待解码的字符串
   * @returns 解码后的字符串
   */
  static decode(input: string): string {
    let output = '';
    let chr1: number, chr2: number, chr3: number;
    let enc1: number, enc2: number, enc3: number, enc4: number;
    let i = 0;

    const utf8Decode = (str: string): string => {
      try {
        return decodeURIComponent(escape(str));
      } catch (e) {
        return str;
      }
    };

    input = input.replace(/[^A-Za-z0-9+/=]/g, '');

    while (i < input.length) {
      enc1 = this.chars.indexOf(input.charAt(i++));
      enc2 = this.chars.indexOf(input.charAt(i++));
      enc3 = this.chars.indexOf(input.charAt(i++));
      enc4 = this.chars.indexOf(input.charAt(i++));

      chr1 = (enc1 << 2) | (enc2 >> 4);
      chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
      chr3 = ((enc3 & 3) << 6) | enc4;

      output += String.fromCharCode(chr1);

      if (enc3 !== 64) {
        output += String.fromCharCode(chr2);
      }
      if (enc4 !== 64) {
        output += String.fromCharCode(chr3);
      }
    }

    return utf8Decode(output);
  }
}
