import { create } from 'zustand'
const userConversation=create((set)=>({
    selectedConversation:null,
    setSelectedConversation:(selectedConversation)=>set({selectedConversation}),
    messaging:[],
    setMessage:(messaging)=>set({messaging})

}))

export default userConversation;





