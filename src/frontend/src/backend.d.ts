import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface ImageRecord {
    id: string;
    processingError?: string;
    processingComplete: boolean;
    isRaw: boolean;
    processed?: ExternalBlob;
    original: ExternalBlob;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getCallerUserRole(): Promise<UserRole>;
    getSpecificImage(imageId: string): Promise<ImageRecord>;
    getUserImages(): Promise<Array<ImageRecord>>;
    isCallerAdmin(): Promise<boolean>;
    setProcessingStatus(imageId: string, processed: ExternalBlob | null, complete: boolean, error: string | null): Promise<boolean>;
    uploadImage(id: string, original: ExternalBlob, isRaw: boolean): Promise<void>;
}
