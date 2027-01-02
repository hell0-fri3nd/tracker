import CustomLogo from './custom-logo';

type CustomAppLoadingProps = {
  label?: string;
};

const CustomAppLoading = ({ label = 'Getting your tracker ready…' }: CustomAppLoadingProps) => (
  <div
    role="status"
    className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-background px-6"
  >
    <CustomLogo
      size={56}
      title=""
      animated
    />
    <p className="text-base text-muted-foreground">{label}</p>
  </div>
);

export default CustomAppLoading;
