// File interface
export interface IFile {
    path: string;
    size: number;
    encoding: string;
    mimetype: string;
    filename: string;
    fieldname: string;
    destination: string;
    originalname: string;
}

export default File;
