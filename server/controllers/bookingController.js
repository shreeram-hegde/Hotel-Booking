//Function to check availability of a room
import Booking from "../models/Booking.js"
import Room from "../models/Room.js";
import Hotel from "../models/Hotel.js";
import stripe from "stripe";

const checkAvailability = async ({checkInDate, checkOutDate, room}) =>{
    try{
        const bookings = await Booking.find({
            room,
            checkInDate: { $lte: checkOutDate },
            checkOutDate: { $gte: checkInDate }
        })

        const isAvailable = bookings.length === 0;
        return isAvailable;
    }catch(error) {
        console.error(error.message);
    }

}

//API to check availability of a room
//Post /api/booking/check-availability

export const checkAvailabilityAPI = async (req, res) => {
    try{
        const { room, checkInDate, checkOutDate } = req.body;
        const isAvailable = await checkAvailability({ checkInDate, checkOutDate, room});
        res.json({
            success: true,
            isAvailable
        });
    }catch(error) {
        res.json({
            success: false,
        message: error.message})
        
    }
}

//API to book a room
//Post /api/bookings/book

export const createBooking = async (req, res) => {
    try {
        const { room, checkInDate, checkOutDate, guests } = req.body;
        const user = req.user._id;

        //Before booking, check if the room is available
        const isAvailable = await checkAvailability({ checkInDate, checkOutDate, room });

        if(!isAvailable){
            return res.json({ success: false, message: "Room is not available for the selected dates." });
        }

        //Get totalPrice for the room
        const roomData = await Room.findById(room).populate('hotel');
        let totalPrice = roomData.pricePerNight;

        //calculate total price based on number of nights
        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);
        const timeDIff = checkOut.getTime() - checkIn.getTime();
        const nights = Math.ceil(timeDIff / (1000 * 3600 * 24));

        totalPrice *= nights;
        const booking =await Booking.create({
            user,
            room,
            hotel: roomData.hotel._id,
            guests: +guests,
            checkInDate,
            checkOutDate,
            totalPrice
        });


        res.json({
            success: true,
            message: "Booking created successfully"
        });
    }
    catch (error) 
    {
        console.log(error.message);
        res.json({
            success: false,
            message: "Failed to create booking"});
    }
}


//API to get bookings of a user
//Get /api/bookings/user

export const getUserBookings = async (req, res) => {
    try{
        const user = req.user._id;
        const bookings = await Booking.find({ user })
            .populate("room hotel").sort({ createdAt: -1 });
        res.json({
            success: true,
            bookings
        });
    }catch (error) {
        res.json({
            success: false,
            message: "Failed to fetch bookings"
        });
    }
}


export const getHotelBookings = async (req, res) => {
  try{
      const hotel = await Hotel.findOne({ owner: req.auth.userId});
    if(!hotel) {
        return res.json({
            success: false,
            message: "Hotel not found"
        });
    }
    
    const bookings = await Booking.find({ hotel: hotel._id })
        .populate("room hotel user").sort({ createdAt: -1 });
    const totalBookings = bookings.length;
    const totalRevenue = bookings.reduce((acc, booking) => acc + booking.totalPrice, 0);
    res.json({
        success: true,
        dashBoardData: {
            totalBookings,
            totalRevenue,
            bookings
        }});
    } catch (error) {
        console.log("error")
        res.json({
            success: false,
            message: "Failed to fetch bookings"
        });
    }
  }

  export const stripePayment = async (req, res) =>{
    try{
        
        const {bookingId } = req.body;

        console.log( "bookingId", bookingId)

        const booking = await Booking.findById(bookingId);
        const roomData = await Room.findById(booking.room).populate('hotel');
        const totalPrice = booking.totalPrice;

        

        const {origin} = req.headers;
        const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY);
        
        const line_items = [
            {
                price_data: {
                    currency: "usd",
                    product_data: {
                        name: roomData.hotel.name
                    },
                    unit_amount: totalPrice * 100,
                },
                quantity: 1,
            }
        ]
        console.log(line_items)
        //Create a checkout session
        const session = await stripeInstance.checkout.sessions.create({
            line_items,
            mode: "payment",
            success_url: `${origin}/loader/my-bookings`,
            cancel_url: `${origin}/my-bookings`,
            metadata: {
                bookingId,
            }

         })
         res.json({
            success: true,
            url: session.url
         })
    }catch(error) {
        res.json({
            success: false,
            message: "Payment failed"
        })
    }
  }