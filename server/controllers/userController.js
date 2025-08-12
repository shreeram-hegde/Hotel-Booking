
//Get /api/user/
export const getUserData = async (req, res) => {
    try{
        // console.log(req.user);
        const role = req.user.role;
        const SearchedCities = req.user.recentSearchedCities;
        res.json({
            success: true,
            role,
            SearchedCities
        })
    }catch(error){
        res.json({ success: false, message: error.message });
        console.log("error in controller")
    }
}




//Store User Recent Searched Cities 
export const storeRecentSearchedCities = async (req, res) => {
    try {
        const { recentSearchedCities } = req.body;
        const user = await req.user;

        if(user.recentSearchedCities.length < 3) {
            user.recentSearchedCities.push(recentSearchedCities);
        }else {
            user.recentSearchedCities.shift();
            user.recentSearchedCities.push(recentSearchedCities);
        }
        await user.save();
        console.log(user.recentSearchedCities);
        res.json({
            success: true,
            message: "City Added"})

        } catch (error) { 
            console.log("error in controller")
            res.json({ success: false, message: error.message });
            
        }
    }
        