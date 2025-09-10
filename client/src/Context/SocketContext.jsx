import io from 'socket.io-client'
import { createContext,useContext, useEffect, useState } from 'react'
import { useAuth } from '../components/context/Authcontext';
const SocketContext=createContext();
export const useSocketContext=()=>{
return useContext(SocketContext)
}
export const SocketContextProvider=({children})=>{
    const [socket,setSocket]=useState(null);
    const [onlineUsers,setOnlineUsers]=useState([])
    const {authUser}=useAuth();
    const [unreadCounts, setUnreadCounts] = useState({}); // State to store unread counts



    useEffect(()=>{
        if(authUser){
            const socket=io("http://localhost:5000/",{
                query:{
                    userId:authUser?._id
                }
            })

            socket.on('getOnlineUsers',(user)=>{
                console.log('Online users:', user); // Log to check received data
                setOnlineUsers(user)
            })

            socket.on('showUnreadMessageCount', (data) => {
                console.log("Received unread count update:", data);

                setUnreadCounts((prevCounts) => ({
                  ...prevCounts,
                  [data.conversationId]: data.unreadCount,
                }));
                console.log("This is the data of conversation",data);
              });

            
              // 
              // Clean up socket connection when user logs out or component unmounts
    
            
            setSocket(socket)
            return()=>socket.close();
        }else{
            if(socket){
                socket.close();
                setSocket(null);
            }
        }
    },[authUser])

return(
    <SocketContext.Provider value={{socket,onlineUsers,
    unreadCounts, setUnreadCounts
    }}>
        {children}
   </SocketContext.Provider>
)
}