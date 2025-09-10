import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import axios from 'axios';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch , faSignOut} from "@fortawesome/free-solid-svg-icons";
import { logoutSuccess, showNotification } from './notification/Toastify';
import { useAuth } from './context/Authcontext';
import userConversation from './Zustand/userConversation';
import '../App.css';
// import { useSocketContext } from '../Context/socketContext';
// import { useSocketContext } from '../Context/SocketContext';
import { useSocketContext } from '../Context/socketContext';
import { useVisibleChat } from './context/VisibleChat';
import Swal from 'sweetalert2'
import notify from "../assets/notify.mp3";
// import { unReadMessageCount } from '../../../server/controllers/allControllers';

const MessageBox = () => {


  const [lastMessages, setLastMessages] = useState([]);
  const [chatUser,setChatUser]=useState([]);
  const [showLastMessage,setShowLastMessage]=useState([]);
  const searchResRef=useRef();
  const searchResRef2=useRef();
  const chatUserRef=useRef();
  const crum=useRef();
  const {authUser,setAuthUser}=useAuth();
  const {messaging,setMessage,selectedConversation,setSelectedConversation}=userConversation();
  const {onlineUsers,socket}=useSocketContext();
  const [conversations, setConversations] = useState([]);
  const [messageNotifyCount,setMessageNotifyCount]=useState(0);
  const {chatShown,setChatShown} = useVisibleChat();
  const { unreadCounts, setUnreadCounts } = useSocketContext();


  // const [unReadMessageCount,setUnReadMessageCount]=useState([]);


  

  const nowOnline=chatUser.map((user)=>(user._id))

  const isOnline=nowOnline.map(userId => onlineUsers.includes(userId))
  // console.log("This is online user",isOnline);
  console.log("Chat User IDs (isOnline):", isOnline); // List of IDs from chatUser
console.log("Online Users:", onlineUsers);



  const [inboxClicking, setInboxClicking] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  














  const handleUserClick = async (user) => {
    console.log("THIS IS SEARCHER ................", user);
    console.log("Conversation ID:", user.conversationId); // Log the conversationId
   
    try {
        // Mark messages as read for the selected conversation
        await axios.put(
            `http://localhost:5000/users/conversations/${user._id}/markAsRead`,
            {},
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                },
            }
        );

        // Update the selected user
        setSelectedConversation(user);
        setSelectedUserId(user._id);
        console.log("Selected User Data:", user); // Log the full user data
        console.log("Selected User ID:", user._id);
        setChatShown(true);
        console.log("The visibility of chat is", chatShown);
    } catch (err) {
        console.error("Error marking messages as read:", err);
    }
};
        // Set the clicked user's ID as the selected user


  const handleInboxClicking=()=>{
    setInboxClicking(true);


  }



  useEffect(()=>{
    const chatUserHandler=async()=>{


      try {
        // Make sure you are retrieving the token correctly
        const token = localStorage.getItem('authToken'); // Make sure 'authToken' exists in localStorage
    
        if (!token) {
          console.error("No token found. Please make sure you are logged in.");
          return;
        }
        const chatters=await axios.get(' http://localhost:5000/users/currentchatters',{
          headers: {
              'Content-Type': 'application/json',
               'Authorization': `Bearer ${token}`
          }}
        );



         const data=chatters.data;
         console.log("This is the data of CURRENTCHATTER",data);
         setChatUser(data);

        
        //  setUnreadCounts((prev)=>)
        //  setUnreadCounts(data)
        console.log("Updated unreadCounts:", unreadCounts);
        console.log("API Response:", chatters.data);
      }catch (err) {
        if (err.response && err.response.status === 401) {
          // Clear the token from local storage
          localStorage.removeItem('authToken');
  
          // Redirect to login page
          navigate('/login');
        }
          console.error(err);
        } finally {
          console.log("This is always running");
        }
      };
      chatUserHandler();
    }, [messaging]);

  

 
  console.log("The user is ",chatUser);
  const navigate=useNavigate();
  const [searchSubmit,setSearchSubmit]=useState('');
  const [searchResults, setSearchResults] = useState([]);
  const handleSearchInputChange = (e) => {
    setSearchSubmit(e.target.value);
    // Update the search term
  };
  useEffect(()=>{





  },[messaging])

  function handleLogout() {
    Swal.fire({
      title: "Are you sure?",
      text: "You will be logged out of your account.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#5A4FFF",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, logout!"
    }).then((result) => {
      if (result.isConfirmed) {
        axios.get('http://localhost:5000/users/create/logout')
          .then((response) => {
            console.log(response.data.message); // Should log 'Logout Successfully'
  
            // Remove tokens and clear user data

  
            Swal.fire({
              title: "Logged Out",
              text: "You have been logged out successfully.",
              icon: "success"
            });
            localStorage.removeItem('authToken'); 
            localStorage.removeItem('chatApp');
  
            // Navigate to login page after logout
            navigate('/login');
          })
          .catch((error) => {
            console.error('Logout error:', error);
          });
      }
    });
  }

useEffect(()=>{
  const getMessages=async()=>{
    try{
      const token = localStorage.getItem('authToken'); // Make sure 'authToken' exists in localStorage
    
      if (!token) {
        console.error("No token found. Please make sure you are logged in.");
        return;
      }
      const getMsg=await axios.get(`http://localhost:5000/users/recieve/message/${selectedConversation?._id}`,{
        headers: {
            'Content-Type': 'application/json',
             'Authorization': `Bearer ${token}`
        }});
      const data=await getMsg.data;

      if(!data){
        console.log(data.message);

      }
      else{
        setMessage(data);
      }


    }
    catch(err){
        if (err.response && err.response.status === 401) {
          // Clear the token from local storage
          localStorage.removeItem('authToken');
  
          // Redirect to login page
          navigate('/login');
        }
          console.error(err);
    }
  }
  if(selectedConversation?._id){
    getMessages();
  }

},[selectedConversation?._id,setMessage])

useEffect(() => {
  if (socket) {
    socket.on('lastMessageUpdate', (data) => {
      setLastMessages((prevMessages) =>
        prevMessages.map((msg) =>
          msg.conversationId === data.conversationId
            ? { ...msg, lastMessage: data.lastMessage, lastMessageTime: data.lastMessageTime }
            : msg
        )
      );


    });

  //   socket.on('showUnreadMessageCount', (data) => {
  //     setUnreadCounts((prevCounts) => ({
  //         ...prevCounts,
  //         [data.conversationId]: data.unreadCount,
  //     }));
  // });



    // fetchUnreadCount();


    return () => {
      socket.off('lastMessageUpdate');
      // socket.off('showUnreadMessageCount');

    };
  }
  // fetchUnreadCount();
}, [socket]);


console.log("This is chatting detail",messaging);


const handleSearchSubmit=async (e)=>{
  e.preventDefault();

  try {
    // Make sure you are retrieving the token correctly
    const token = localStorage.getItem('authToken'); // Make sure 'authToken' exists in localStorage

    if (!token) {
      console.error("No token found. Please make sure you are logged in.");
      return;
    }

    const search =await axios.get(`http://localhost:5000/users/message/search?search=${searchSubmit}`,  {
      headers: {
        Authorization: `Bearer ${token}` // Include the token in the headers
      }
    });
    const data = search.data;
    console.log("Search results:", data);

    if (data) {
        setSearchResults(data); // Update the search results state
    }
  } catch (err) {
    console.error("Error on searching results:", err);
  } finally {
    console.log("This is always running");
  }
};







console.log("This is all messaging",messaging);
 
  useEffect(() => {
    const getMessages = async () => {
      try {
        const token = localStorage.getItem("authToken");

        if (!token) {
          console.error("No token found.");
          return;
        }

        const response = await axios.get("http://localhost:5000/users/getallchat", {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        const data = response.data.data;
        console.log("This is serious problem",data);



        const unreadCountsMap = data.reduce((acc, user) => {
          acc[user.conversationId] = user.unreadCount || 0;
          return acc;
      }, {});
      console.log("THIS IS UNREAD COUNT MAP",unreadCountsMap);

      setUnreadCounts(unreadCountsMap);



        // Process the fetched chats and their last message for each conversation
        const processedConversations = data.map((chat) => ({
          conversationId: chat._id,
          participants: chat.partcipants,
          lastMessage: chat.lastMessage?.message || "No messages yet",
          lastMessageTime: chat.lastMessage?.createdAt || null,
        }));

        setLastMessages(processedConversations)
        console.log("This is processed messages",processedConversations);

      } catch (err) {
        console.error("Error fetching messages:", err.message);
      }
    };
    getMessages();
  }, [messaging]);
console.log("This is last time",lastMessages);
console.log("This is  the part of chatUser component",chatUser);
console.log("This is part of messeging component",messaging)


  console.log("Waaahh waaaah search result is",searchResults)
  console.log("Waaahh waaaah search submit is",searchSubmit)

  
  // const markMessagesAsRead = async (userId, conversationId) => {
  //   try {
  //     const token = localStorage.getItem('authToken');
  //     await axios.put(
  //       'http://localhost:5000/users/api/messages/mark-as-read',
  //       { userId, conversationId },
  //       { headers: { Authorization: `Bearer ${token}` } }
  //     );
  //     setUnreadCount(0); // Reset the unread count for this conversation
  //   } catch (error) {
  //     console.error('Error marking messages as read:', error);
  //   }
  // };
  
  const handleUnreadMessageCountClick = (user) => {
    setSelectedConversation(user);
    markMessagesAsRead(authUser._id, selectedConversation?._id);
  };

  const handleUserClickOfOption = async (user) => {
    try {
        // Call the backend to mark messages as read for this conversation
        await axios.put(
            `http://localhost:5000/users/conversations/${user.conversationId}/markAsRead`,
            {},
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                },
            }
        );

        // Update the selected user
        setSelectedUserId(user._id);
        setSelectedConversation(user)
    console.log("Selected User Data:", user);    // Log the full user data
    console.log("Selected User ID:", user._id); 
    setChatShown(true);
    console.log("The visibility of chat is",chatShown);
    } catch (err) {
        console.error("Error marking messages as read:", err);
    }
};

  // useEffect(() => {
  //   if (socket) {
  //     socket.on('newMessage', (newMessage) => {
  //       if (newMessage.reciever === authUser._id && !newMessage.isRead) {
  //         setUnreadCounts((prevCount) => prevCount + 1);
  //       }
  //     });
  
  //     return () => {
  //       socket.off('newMessage');
  //     };
  //   }
  // }, [socket, authUser._id]);

  return (
    <>

    <div className={`md:w-full sm:w-full lg:left-0 lg:fixed lg:w-[370px] lg:p-5 lg:bg-white md:bg-[000033] lg:border lg:border-r-[2px] sm:bg-white lg:h-[100%] w-full px-6 py-8 h-[100%] fixed
    lg:${chatShown && "block"}
    ${
    chatShown ? "hidden" : "block"
  }
  
   sm:${
    chatShown ? "hidden" : "block"
  }

  
  `}>

      {/* <div className="mt-16"> Adjust the margin-top to place content below the fixed header */}
      {/* /* Search input */} 
      <form className='flex items-center text-black justify-center space-x-3 sm:pb-5 lg:pb-0' onSubmit={handleSearchSubmit}>
  <div className="box h-[42px] lg:h-[40px] md:h-[65px] sm:h-[52px] bg-gradient-to-r from-[#5A4FFF] to-[#6C5CE7] hover:bg-blue-600 rounded-md flex items-center">
    <FontAwesomeIcon 
      icon={faSignOut} 
      onClick={handleLogout} 
      className='text-md text-white lg:px-3 p-2 lg:py-1 rounded-md rotate-180 cursor-pointer sm:p-3 text-xl px-4 sm:px-4 lg:text-[16px] md:text-[28px]  ' 
    />
  </div> 

  <div className="relative w-full flex items-center">
    <input
      type="text"
      name="search"
      value={searchSubmit}
      onChange={handleSearchInputChange}
      id="search"
      placeholder="Search"
      className="text-black outline-none p-2 lg:p-2 lg:w-full sm:text-xl sm:py-2 sm:px-3 w-full rounded-lg border-[1px] lg:pr-10 border-gray-300 pr-10 lg:h-[40px] h-[40px] sm:h-[52px] lg:text-sm md:py-8 md:text-[27px]"
    />
    <span className="absolute inset-y-0 right-3 flex items-center" onClick={handleSearchSubmit}>
      <FontAwesomeIcon icon={faSearch} className=" md:text-[24px] sm:text-lg text-black-400 cursor-pointer sm:pr-1 lg:pr-1 lg:text-sm" />
    </span>
  </div>
</form>



        {/* Inbox & Explore Buttons */}
      {/* </div>} */}
      {/* <div className="flex flex-row my-4  justify-between py-[4px] rounded-lg">
        <button onClick={handleInboxClicking} className={` flex-1 mx-1 py-2 text-md rounded-md bg-gradient-to-r from-[#5A4FFF] to-[#6C5CE7] text-white hover:bg-blue-600 transition-all   hover:text-white font-semibold`}>
          Inbox <span className="  justify-end ml-2 text-xs bg-white text-[#1c125b] px-2 py-1 rounded-full">24</span>
        </button>
        <button onClick={handleInboxClicking} className={` flex-1 mx-1 py-2 text-md rounded-md bg-[#6A5ACD] text-white shadow-[0_3px_3px_#6A5ACD] hover:shadow-[0_4px_5px_#4A90E2]  border-[#1c125b] hover:bg-gradient-to-r hover:from-[#6A5ACD] hover:to-[#4A90E2] hover:text-white transition-all font-semibold`}>
          Explore <span className="  justify-end ml-2 text-xs bg-white text-[#1c125b] px-2 py-1 rounded-full">12</span>
        </button>
      </div> */}

      {/* Title */}
      <div className="my-5 mb-6">
        <h1 className="lg:text-lg sm:text-2xl md:text-3xl font-bold text-gray-800 ">Messages</h1>
        <button className="w-full py-2 mt-3 bg-gradient-to-r from-[#5A4FFF] to-[#6C5CE7] hover:bg-blue-600 flex items-center justify-center gap-0
        rounded-md   text-white hover:text-white transition-all sm:text-xl sm:py-4 lg:text-[16px] lg:py-2 md:text-[28px] md:py-5">Create New Group</button>
      </div>

      {
searchSubmit.length > 0 ? (
  searchResults.length > 0 ? (
    // <div className=" scrollbar-hide sm:pt-2 space-y-4 chat-body mt-4 overflow-y-auto h-[calc(100vh-180px)]"> {/* Adjust max-height as needed */}

<div className=" scrollbar-hidden limp h-[calc(100vh-180px)] sm:pt-2 lg:space-y-2 space-y-4 overflow-y-auto lg:pt-0 ">

          {searchResults.map((result) => {
        const userLastMessage = lastMessages.find((msg) =>
          msg.participants.some((participant) => participant._id === result._id)

        );
        const unreadCount = result.unreadCount || 0; // Get the unread count from the search result


        return (
          <div
            onClick={() => handleUserClick(result)}
            className={`flex justify-between items-center p-2 cursor-pointer ${
              selectedUserId === result._id
                ? 'bg-gradient-to-r from-[#6A5ACD] to-[#4A90E2]'
                : 'bg-[#DFE2FD]'
            } rounded-lg border border-r-[2px] border-gray-100`}
            key={result._id}
          >
                <div className="flex items-center  lg:py-0  lg:px-0 sm:py-2 sm:px-1 ">
                <div className="relative sm:w-12 sm:h-14 w-10 lg:h-14 flex items-center justify-center md:w-20 lg:w-10 h-16 md:h-24">
                <img
                  src={`http://localhost:5000${result?.pic}`}
                  alt="profile"
                  className="w-10 h-10 lg:w-10 lg:h-10 sm:w-12 sm:h-12 md:w-20 md:h-20 sm:rounded-full rounded-full bg-gray-300"
                  />
                {result.isOnline && (
                  <span className="absolute top-0 left-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
                )}
              </div>
              <div className="ml-3 sm:ml-5 lg:ml-3 md:ml-4">
              <h1
                      className={`text-[1rem] mt-1 md:text-[28px] md:mb-2 font-semibold sm:text-2xl lg:text-sm ${
                        selectedUserId === result._id
                      ? 'text-white'
                      : 'text-violet-950'
                  }`}
                >
                  {result.name}
                </h1>
                <h1
  className={`text-sm font-normal mt-1 sm:text-lg md:text-[20px] lg:text-xs ${
    selectedUserId === result._id ? "text-white" : "text-violet-950"
  }`}
>
  {userLastMessage && typeof userLastMessage.lastMessage === "string" && userLastMessage.lastMessage.trim() !== ""
    ? userLastMessage.lastMessage.length > 28
      ? userLastMessage.lastMessage.substring(0, 28) + "......"
      : userLastMessage.lastMessage
    : userLastMessage
    ? "File sent"
    : "No messages yet"}
</h1>
              </div>
            </div>
            <div className="flex flex-col items-center text-xs sm:pr-2 lg:pr-0 sm:space-y-2 sm:text-[16px] lg:space-y-1 lg:text-[11px] lg:text-none space-y-1 mr-1 md:space-y-3 ">
            {unreadCount > 0 && (
                <>
              
                   <span
                   className={`text-violet-950 font-semibold md:text-[20px] lg:text-xs ${
                    selectedUserId === result._id
                       ? "text-white"
                       : "text-violet-950"
                   }`}
                 >
                   Just now
                 </span>
          <span
            className={`w-6 h-6 sm:w-8 sm:h-8 md:w-12 md:h-12 lg:w-6 lg:h-6 bg-[#6a5acd] text-bg-gradient-to-r from-[#6a5acd] to-[#4A90E2] rounded-full flex items-center justify-center text-xs sm:text-[17px] lg:text-[12px] md:text-[24px] ${
              selectedUserId === result._id ? "text-[#6a5acd] bg-white" : "bg-[#6a5acd] text-white"
            }`}
          >
    {unreadCount}
    </span>
    </>
        )}
            </div>
          </div>
        );
      })}
    </div>
  ) : (
    <div className="text-center text-xl">No users found</div>
  )
) : (
  <div className="inbox-container">
  <div className="scrollbar-hidden limp h-[calc(100vh-250px)] sm:pt-2 lg:space-y-2 space-y-4 overflow-y-auto lg:pt-0">
    {chatUser.map((user, ind) => {
      const userLastMessage = lastMessages.find((msg) =>
        msg.participants.some((participant) => participant._id === user._id)
      );
      console.log("This is chatuser",chatUser)
      console.log("THIS IS THE USER LAST MESSAGE",userLastMessage);

      console.log("User Conversation ID:", user.conversationId);
      console.log("THIS UNREAD COUTING",unreadCounts);
  console.log("Unread Count for User:", unreadCounts[user.conversationId]);

      // Fetch the unread count for this user/conversation
      // const unreadCount = userLastMessage?.unreadCount || 0;
      const unreadCount = unreadCounts[user.conversationId] || 0;
      console.log("YOU ARE FOOOL",unreadCount)


      // console.log("The user last message is ",userLastMessage);
      // const unreadCount = unreadCounts[user.conversationId] || 0;
      // console.log("Now unreadCount is",unreadCount);

      console.log("The UNREADCOUNTS IS",unreadCounts)

      return (
        <div className="" 
         key={user._id}>
          <div
            // onClick={() => handleUnreadMessageCountClick(user)}
            className={`flex justify-between items-center p-2 cursor-pointer ${
              selectedUserId === user._id
                ? "bg-gradient-to-r from-[#6A5ACD] to-[#4A90E2]"
                : "bg-[#DFE2FD]" 
            } rounded-lg border border-r-[2px] border-gray-100`}              onClick={() => handleUserClickOfOption(user)}

          >
            <div className="flex items-center lg:py-0 lg:px-0 sm:py-2 sm:px-1">
              <div className="relative sm:w-12 sm:h-14 w-10 lg:h-14 md:w-20 lg:w-10 h-16 md:h-24 flex items-center justify-center">
                <img
                  src={`http://localhost:5000${user?.pic}`}
                  alt="profile"
                  className="w-10 h-10 lg:w-10 lg:h-10 sm:w-12 sm:h-12 sm:rounded-full rounded-full bg-gray-300 md:w-20 md:h-20"
                />
                {isOnline[ind] && (
                  <span className="absolute top-0 left-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
                )}
              </div>
              <div className="ml-3 sm:ml-5 lg:ml-3 md:ml-4">
                <h1
                  className={`text-[1rem] mt-1 md:text-[28px] md:mb-2 lg:mb-0 font-semibold sm:text-2xl lg:text-sm ${
                    selectedUserId === user._id
                      ? "text-white"
                      : "text-violet-950"
                  }`}
                >
                  {user.name}
                </h1>
                <h1
  className={`text-sm font-normal mt-1 sm:text-lg md:text-[20px] lg:text-xs ${
    selectedUserId === user._id ? "text-white" : "text-violet-950"
  }`}
>
  {userLastMessage && typeof userLastMessage.lastMessage === "string" && userLastMessage.lastMessage.trim() !== ""
    ? userLastMessage.lastMessage.length > 28
      ? userLastMessage.lastMessage.substring(0, 28) + "......"
      : userLastMessage.lastMessage
    : userLastMessage
    && "File sent"
    }
</h1>
              </div>
            </div>
            <div className="flex flex-col items-center text-xs sm:pr-2 lg:pr-0 sm:space-y-2 sm:text-[16px] lg:space-y-1 md:space-y-3 lg:text-[11px] lg:text-none space-y-1 mr-1">
              
           

              {/* Display the unread message count */}
              {unreadCount > 0 && (
                <>
              
                   <span
                   className={`text-violet-950 font-semibold md:text-[20px] lg:text-xs ${
                     selectedUserId === user._id
                       ? "text-white"
                       : "text-violet-950"
                   }`}
                 >
                   Just now
                 </span>
          <span
            className={`w-6 h-6 sm:w-8 sm:h-8 md:w-12 md:h-12 lg:w-6 lg:h-6 bg-[#6a5acd] text-bg-gradient-to-r from-[#6a5acd] to-[#4A90E2] rounded-full flex items-center justify-center text-xs sm:text-[17px] lg:text-[12px] md:text-[24px] ${
              selectedUserId === user._id ? "text-[#6a5acd] bg-white" : "bg-[#6a5acd] text-white"
            }`}
          >
    {unreadCount}
    </span>
    </>
        )}
            </div>
          </div>
        </div>
      );
    })}
  </div>
</div>
  )
}

  
       
 
     
       
       

   



</div>
</>

  );
};

export default MessageBox;
