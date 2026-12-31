import { getProfile } from '../interface';
import CustomAccountMenu from './custom-account-menu';

const CustomSignedIn = async () => <CustomAccountMenu profile={await getProfile()} />;

export default CustomSignedIn;
