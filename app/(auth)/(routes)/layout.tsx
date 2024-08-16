
const AuthLayout = ({children}: {children: React.ReactNode}) => {
    return ( 
        <div className="min-h-full flex items-center border justify-center">
            {children}
        </div>
     );


}

 
export default AuthLayout;