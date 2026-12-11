import React from 'react';
import type { DJEditorConfig, DJEditorInstance } from '../types';
export interface DJEditorReactProps extends Omit<DJEditorConfig, 'value'> {
    /** Controlled HTML value */
    value?: string;
    /** Uncontrolled initial HTML value */
    defaultValue?: string;
    /** Inline styles for the outer wrapper div */
    style?: React.CSSProperties;
}
export declare const DJEditorReact: React.ForwardRefExoticComponent<DJEditorReactProps & React.RefAttributes<DJEditorInstance | null>>;
export default DJEditorReact;
