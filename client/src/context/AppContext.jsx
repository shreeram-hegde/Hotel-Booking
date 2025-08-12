import axios from 'axios';
import { createContext, use, useContext, useEffect,useState} from 'react';
import { useNavigate } from 'react-router-dom';
import {useUser, useAuth} from '@clerk/clerk-react';
import {toast} from 'react-hot-toast';

axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL;

const AppContext = createContext();

export const AppProvider = ({ children }) => {

    const currency = import.meta.env.VITE_CURRENCY;
    const navigate = useNavigate();
    const { user } = useUser();
    const {getToken } = useAuth();

    const [isOwner, setIsOwner] = useState(false);
    const [showHotelReg, setShowHotelReg] = useState(false);
    const [searchedCities, setSearchedCities] = useState([]);
    const [rooms, setRooms] = useState([]);

    const fetchRooms = async () => {
        try{
            const {data} = await axios.get('/api/rooms');
            if(data.success) {
                setRooms(data.rooms);
            } else{
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    }

    const fetchUser = async () => {
    try {
        const response = await axios.get('/api/user', { 
            headers: { Authorization: `Bearer ${await getToken()}` }
        });

        if (response.data.success) {
            setIsOwner(response.data.role === "hotelOwner");
            setSearchedCities(response.data.searchedCities || []);
        } else {
            setTimeout(fetchUser, 5000);
            console.log("Trying to fetch user again");
        }
    } catch (error) {
        toast.error(error.message);
    }
};


    useEffect(() => { 
        if(user) {
            fetchUser();
        }
    }, [user]);

    useEffect(() => { 
        fetchRooms();
    }, []);


    const value = {
        currency,
        navigate,
        user,
        getToken,
        isOwner,
        setIsOwner,
        axios,
        showHotelReg,
        setShowHotelReg,
        searchedCities,
        setSearchedCities,
        rooms,
        setRooms
    }

    

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    )

}
    export const useAppContext = () => useContext(AppContext);