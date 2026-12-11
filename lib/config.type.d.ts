export type HttpConfig = RequestInit & {
    timeout?: number;
};
export type Config = {
    baseUrl?: string;
    http?: HttpConfig;
    SiteID?: string;
    SitePass?: string;
    ShopID?: string;
    ShopPass?: string;
};
