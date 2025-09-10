import { createContext, useContext } from "react";
import { useState } from "react";


export const VisibleChat=createContext();

export const useVisibleChat=()=>{
    return useContext(VisibleChat);
}
export const VisibleChatProvider=({children})=>{
    const [chatShown,setChatShown]=useState(false);

    return <VisibleChat.Provider value={{chatShown,setChatShown}}>
        {children}
    </VisibleChat.Provider>

}

